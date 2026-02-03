import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);
    const token = localStorage.getItem('token');
    
    let headers = req.headers;
    if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    const authReq = req.clone({ 
        withCredentials: true,
        headers: headers
    });
    
    return next(authReq).pipe(
        catchError((error) => {
            if (error.status === 401) {
                // Only redirect if we are not already on the login page to avoid loops
                // But simplified logic:
                localStorage.removeItem('logged_user');
                localStorage.removeItem('token');
                router.navigate(['/auth/login']);
            }
            return throwError(() => error);
        })
    );
};
