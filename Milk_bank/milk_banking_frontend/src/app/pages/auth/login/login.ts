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
    templateUrl: './login.html',
    styleUrls: ['./login.scss']
})
export class Login implements OnInit {
    email = new FormControl('');
    password = new FormControl('');
    checked = new FormControl(false);

    form: FormGroup = <FormGroup>{};

    logging: boolean = false;

    emailStored: string = localStorage.getItem('email') || '';

    @ViewChild('rememberme') chkRememberMe!: CheckboxModule;

    constructor(
        private loginApiService: LoginApiService,
        private cdr: ChangeDetectorRef,
        public router: Router,
        private messageService: MessageService
    ) {}

    ngOnInit(): void {
        this.email.setValue(this.emailStored);
    }

    ngAfterViewInit(): void {
        if (this.email && this.chkRememberMe) {
            this.cdr.detectChanges();
        }
    }

    onCreateForm(builder: FormBuilder) {
        this.form = builder.group({
            email: builder.control('', { validators: [Validators.required, Validators.email] }),
            password: builder.control('', { validators: [Validators.required] }),
            checked: builder.control(false)
        });
    }

    onBlurEmail() {
        const userControl = this.email.value;

        if (userControl) {
            localStorage.setItem('email', userControl);
        }
    }

    onLoginWithGoogle() {
        this.logging = true;
        this.loginApiService.onLoginWithGoogle().then(
            (res: any) => {
                // Redirect handled by service
            },
            (err) => {
                this.logging = false;
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to initiate Google Login' });
            }
        );
    }

    async onLogin() {
        this.logging = true;

        const _payload = {
            email: this.email.value,
            password: this.password.value
        };

        this.loginApiService.onLogin(_payload).then(
            (res: any) => {
                this.logging = false;
                
                if (res.mustChangePassword) {
                    this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'You must change your password.' });
                    this.router.navigate(['/auth/change-password']);
                } else {
                    this.router.navigate(['']);
                }
            },
            (err) => {
                this.logging = false;
                let detail = 'Something went wrong!';
                if (err.status === 401) {
                    detail = 'Invalid credentials.';
                } else if (err.status === 403 && err.error?.mustChangePassword) {
                    // This is how my middleware might return it? 
                    // Actually my middleware returns 403 ForbiddenException with message.
                    detail = 'Password change required.';
                }
                this.messageService.add({ severity: 'error', summary: 'Error', detail: detail });
            }
        );
    }
}
