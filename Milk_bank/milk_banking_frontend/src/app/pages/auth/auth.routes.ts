import { Routes } from '@angular/router';
import { Access } from './access';
import { Login } from './login/login';
import { Error } from './error';
import { ChangePassword } from './change-password/change-password';
import { ForgotPassword } from './forgot-password/forgot-password';

export default [
    { path: 'access', component: Access },
    { path: 'error', component: Error },
    { path: 'login', component: Login },
    { path: 'change-password', component: ChangePassword },
    { path: 'forgot-password', component: ForgotPassword }
] as Routes;
