import { ChangeDetectorRef, Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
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
    selector: 'app-change-password',
    standalone: true,
    imports: [ButtonModule, InputTextModule, PasswordModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ReactiveFormsModule, ProgressBarModule, CommonModule, ToastModule],
    templateUrl: './change-password.html'
})
export class ChangePassword {
    // currentPassword = new FormControl('', [Validators.required]);
    newPassword = new FormControl('', [Validators.required, Validators.minLength(6)]);
    confirmPassword = new FormControl('', [Validators.required]);

    loading: boolean = false;

    constructor(
        private loginApiService: LoginApiService,
        private router: Router,
        private messageService: MessageService
    ) {}

    onChangePassword() {
        if (this.newPassword.invalid || this.confirmPassword.invalid) {
             this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please fill in all fields correctly.' });
             return;
        }

        if (this.newPassword.value !== this.confirmPassword.value) {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Passwords do not match.' });
            return;
        }

        this.loading = true;
        const payload = {
            // currentPassword: this.currentPassword.value,
            newPassword: this.newPassword.value,
            confirmPassword: this.confirmPassword.value
        };

        this.loginApiService.forceChangePassword(payload).then(
            async (res) => {
                try {
                    await this.loginApiService.refreshProfile();
                    this.loading = false;
                    this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Password changed successfully.' });
                    setTimeout(() => {
                        this.router.navigate(['']);
                    }, 1000);
                } catch (e) {
                    this.loading = false;
                    this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Password changed but failed to refresh session. Please login again.' });
                    this.router.navigate(['/auth/login']);
                }
            },
            (err) => {
                this.loading = false;
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to change password.' });
            }
        );
    }
}
