import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { RippleModule } from 'primeng/ripple';
import { AppFloatingConfigurator } from '../../../layout/component/app.floatingconfigurator';
import { LoginApiService } from '../../../api/login/login.api.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ProgressBarModule } from 'primeng/progressbar';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ButtonModule, CheckboxModule, InputTextModule, PasswordModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ReactiveFormsModule, ProgressBarModule, CommonModule, ToastModule],
    providers: [MessageService],
    templateUrl: './login.html',
    styleUrls: ['./login.scss']
})
export class Login implements OnInit {
    username = new FormControl('', [Validators.required]);
    password = new FormControl('', [Validators.required]);
    checked = new FormControl(false);

    form: FormGroup = <FormGroup>{};

    logging: boolean = false;

    username1: string = localStorage.getItem('username') || '';

    @ViewChild('rememberme') chkRememberMe!: CheckboxModule;

    constructor(
        private loginApiService: LoginApiService,
        private cdr: ChangeDetectorRef,
        public router: Router,
        private messageService: MessageService
    ) { }

    ngOnInit(): void {
        this.username.setValue(this.username1);
    }

    ngAfterViewInit(): void {
        if (this.username && this.chkRememberMe) {
            this.cdr.detectChanges();
        }
    }

    onCreateForm(builder: FormBuilder) {
        this.form = builder.group({
            username: builder.control('', { validators: [Validators.required] }),
            password: builder.control('', { validators: [Validators.required] }),
            checked: builder.control(false)
        });
    }

    onBlurUsername() {
        const userControl = this.username.value;

        if (userControl) {
            localStorage.setItem('username', userControl);
        }
    }

    isRememberMe(event: any) {
        if (event.checked) {
            const userControl = this.username.value;

            if (userControl) {
                localStorage.setItem('username', userControl);
            }
        } else {
            if (this.username) {
                localStorage.removeItem('username');
            }
        }
    }

    async onLogin() {
        if (this.username.invalid || this.password.invalid) {
            this.username.markAsDirty();
            this.password.markAsDirty();
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please fill in all required fields' });
            return;
        }

        this.logging = true;

        const _payload = {
            username: this.username.value,
            password: this.password.value
        };

        setTimeout(() => {
            this.loginApiService.onLogin(_payload).then(
                (res) => {
                    this.router.navigate(['']);
                    this.logging = false;
                },
                (rej) => {
                    this.logging = false;

                    // Handle Unverified Account
                    if (typeof rej === 'string' && rej.includes('Account not verified')) {
                        // Store identifier so verify page knows who to verify
                        // We use the input username/email
                        localStorage.setItem('verification_identifier', this.username.value || '');

                        this.messageService.add({
                            severity: 'info',
                            summary: 'Verification Required',
                            detail: rej,
                            life: 5000
                        });

                        setTimeout(() => {
                            this.router.navigate(['/auth/verify']);
                        }, 2000);
                        return;
                    }

                    // Handle other errors
                    this.messageService.add({ severity: 'error', summary: 'Login Failed', detail: rej || 'Invalid credentials. Please check your username and password.' });
                }
            );
        }, 1000);
    }
}
