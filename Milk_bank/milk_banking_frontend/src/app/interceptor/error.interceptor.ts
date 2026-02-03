import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, throwError } from 'rxjs';
import { AuthDialogService } from '../shared-component/auth-dialog.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const messageService = inject(MessageService);
  const authDialogService = inject(AuthDialogService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unknown error occurred!';

      // Handle Blob errors (sometimes backend returns JSON in Blob)
      if (error.error instanceof Blob && error.error.type === 'application/json') {
           // We can't easily read blob here synchronously, but usually we just handle status
      }

      if (error.error instanceof ErrorEvent) {
        // Client-side error
        errorMessage = `Error: ${error.error.message}`;
      } else {
        // Server-side error
        if (error.status === 401) {
             // Unauthorized - Session expired
             authDialogService.showDialog();
             return throwError(() => error);
        }
        
        if (error.status === 403) {
            errorMessage = 'Access Denied: You do not have permission to access this resource.';
             if (error.error?.mustChangePassword) {
                 errorMessage = 'Password change required.';
             }
        } else {
             errorMessage = error.error?.message || error.message || `Error Code: ${error.status}`;
        }
      }
      
      // Use MessageService to show toast
      if (error.status !== 401) {
          messageService.add({ severity: 'error', summary: 'Error', detail: errorMessage });
      }

      return throwError(() => error);
    })
  );
};
