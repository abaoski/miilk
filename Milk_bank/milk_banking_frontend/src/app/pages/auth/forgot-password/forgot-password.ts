import { ChangeDetectorRef, Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RippleModule } from 'primeng/ripple';
import { AppFloatingConfigurator } from '../../../layout/component/app.floatingconfigurator';
import { LoginApiService } from '../../../api/login/login.api.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ProgressBarModule } from 'primeng/progressbar';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-forgot-password',
    standalone: true,
    imports: [ButtonModule, InputTextModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ReactiveFormsModule, ProgressBarModule, CommonModule, ToastModule],
    templateUrl: './forgot-password.html'
})
export class ForgotPassword {
    email = new FormControl('', [Validators.required, Validators.email]);
    loading: boolean = false;

    constructor(
        private loginApiService: LoginApiService,
        private router: Router,
        private messageService: MessageService
    ) {}

    onSubmit() {
        if (this.email.invalid) {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please enter a valid email address.' });
            return;
        }

        this.loading = true;
        this.loginApiService.forgotPassword(this.email.value || '').then(
            (res: any) => {
                this.loading = false;
                
                if (res.temporaryPassword) {
                    // Show temporary password clearly
                    this.messageService.add({ 
                        severity: 'success', 
                        summary: 'Temporary Password Generated', 
                        detail: `Password: ${res.temporaryPassword} (Please copy this)`,
                        life: 20000 // Show for 20 seconds
                    });
                    
                    // Redirect after a longer delay to allow copying
                    setTimeout(() => {
                        this.router.navigate(['/auth/login']);
                    }, 20000);
                } else {
                    this.messageService.add({ severity: 'success', summary: 'Success', detail: res.message || 'If the email exists, a password reset instruction has been sent.' });
                    setTimeout(() => {
                        this.router.navigate(['/auth/login']);
                    }, 3000);
                }
            },
            (err) => {
                this.loading = false;
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to process request.' });
            }
        );
    }
}
