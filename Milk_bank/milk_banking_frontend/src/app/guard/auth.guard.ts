import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LoginApiService } from '../api/login/login.api.service';
import { AuthDialogService } from '../shared-component/auth-dialog.service';

export const authGuard: CanActivateFn = async (route, state) => {
    const loginApiService = inject(LoginApiService);
    const authDialogService = inject(AuthDialogService);
    const router = inject(Router);

    if (loginApiService.isLoggedIn()) {
        const user = loginApiService.getPayload();
        if (user?.mustChangePassword && state.url.indexOf('change-password') === -1) {
             router.navigate(['/auth/change-password']);
             return false;
        }
        return true;
    }

    try {
        await loginApiService.refreshProfile();
        const user = loginApiService.getPayload();
        if (user?.mustChangePassword && state.url.indexOf('change-password') === -1) {
             router.navigate(['/auth/change-password']);
             return false;
        }
        return true;
    } catch (e) {
        router.navigate(['/auth/login']);
        return false;
    }
};
