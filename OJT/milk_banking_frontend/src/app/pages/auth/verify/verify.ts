import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RippleModule } from 'primeng/ripple';
import { LoginApiService } from '../../../api/login/login.api.service';
import { ProgressBarModule } from 'primeng/progressbar';
import { CommonModule } from '@angular/common';
import { AppFloatingConfigurator } from '../../../layout/component/app.floatingconfigurator';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { InputOtpModule } from 'primeng/inputotp';

@Component({
    selector: 'app-verification',
    standalone: true,
    imports: [ButtonModule, InputTextModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ReactiveFormsModule, ProgressBarModule, CommonModule, ToastModule, InputOtpModule],
    providers: [MessageService],
    templateUrl: './verify.html'
})
export class Verification implements OnInit {
    form: FormGroup;
    loading: boolean = false;
    resending: boolean = false;
    identifier: string | null = '';
    resendCooldown: number = 0;
    private resendIntervalId: any;

    constructor(
        private fb: FormBuilder,
        private loginApiService: LoginApiService,
        private router: Router,
        private messageService: MessageService
    ) {
        this.form = this.fb.group({
            code: ['', [Validators.required]]
        });
    }

    ngOnInit(): void {
        this.identifier = localStorage.getItem('verification_identifier');
        console.log('Verification Initialized. Identifier:', this.identifier);
        if (!this.identifier) {
            this.messageService.add({ severity: 'warn', summary: 'Missing Information', detail: 'No email/phone found for verification. Please register first.' });
            setTimeout(() => {
                this.router.navigate(['/auth/register']);
            }, 3000);
        }
    }

    private startResendCooldown(seconds: number = 60) {
        // Clear any existing timer
        if (this.resendIntervalId) {
            clearInterval(this.resendIntervalId);
        }

        this.resendCooldown = seconds;

        this.resendIntervalId = setInterval(() => {
            this.resendCooldown--;

            if (this.resendCooldown <= 0) {
                this.resendCooldown = 0;
                clearInterval(this.resendIntervalId);
                this.resendIntervalId = null;
            }
        }, 1000);
    }

    onVerify() {
        if (this.form.invalid || !this.identifier) {
            console.warn('Verification Blocked:', {
                formInvalid: this.form.invalid,
                formErrors: this.form.controls['code'].errors,
                identifierMissing: !this.identifier,
                identifierValue: this.identifier,
                formValue: this.form.value
            });
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please enter a valid 6-digit code' });
            return;
        }

        this.loading = true;
        const rawCode = this.form.value.code;
        const payload = {
            identifier: this.identifier.trim(),
            code: rawCode.toString().trim()
        };

        console.log('Attempting verification with payload:', payload);

        this.loginApiService.onVerify(payload).then(
            (res: any) => {
                this.loading = false;
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Account verified! You can now login.' });

                localStorage.removeItem('verification_identifier');

                setTimeout(() => {
                    this.router.navigate(['/login']);
                }, 2000);
            },
            (err) => {
                this.loading = false;
                console.error('Verification error:', err);
                this.messageService.add({ severity: 'error', summary: 'Error', detail: err || 'Verification failed' });
            }
        );
    }

    onResendCode() {
        if (!this.identifier || this.resendCooldown > 0) return;

        this.resending = true;
        this.loginApiService.onResendCode({ identifier: this.identifier }).then(
            (res: any) => {
                this.resending = false;
                this.messageService.add({ severity: 'info', summary: 'Code Resent', detail: 'A new verification code has been sent.' });
                this.startResendCooldown(60);
            },
            (err) => {
                this.resending = false;
                this.messageService.add({ severity: 'error', summary: 'Error', detail: err || 'Failed to resend code' });
            }
        );
    }
}
