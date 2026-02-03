import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { User } from '../../interface/user/user';
import { Router } from '@angular/router';
import { ApiMainEndpointService } from '../main.api.service';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserRolesApi } from '../admin-user-account/user-roles.service';

@Injectable({
    providedIn: 'root'
})
export class LoginApiService {
    http: HttpClient | undefined;
    api: string;

    _user!: any;
    loggedinUser!: User;

    jwtHelper = new JwtHelperService();
    urlRegister: string;
    urlVerify: string;
    urlResendCode: string;
    urlLogout: string;
    urlUser: string;

    constructor(
        private userRolesConnection: UserRolesApi,
        private router: Router,
        apiMain: ApiMainEndpointService
    ) {
        this.http = apiMain.http;
        this.api = apiMain.urlAuthLogin;
        this.urlRegister = apiMain.urlAuthRegister;
        this.urlVerify = apiMain.urlAuthVerify;
        this.urlResendCode = apiMain.urlAuthResendCode;
        this.urlLogout = apiMain.urlAuthLogout;
        this.urlUser = apiMain.urlManageUserAccount;
    }

    onLogin(params: any) {
        return new Promise((res, rej) => {
            const payload = {
                email: params.username || params.email,
                password: params.password
            };

            this.http?.post(this.api, payload).subscribe({
                next: async (resp: any) => {
                    if (resp.error) {
                        rej(resp.error.message || 'Login failed');
                        return;
                    }

                    // Better Auth returns { user: ..., session: ... }
                    const basicUser = resp.user;
                    const token = resp.token;

                    if (token) {
                        localStorage.setItem('token', token);
                    }

                    if (basicUser && basicUser.id) {
                        // Fetch full user profile with relations to ensure menu works
                        this.http?.get(`${this.urlUser}/${basicUser.id}`).subscribe({
                            next: (fullUser: any) => {
                                this.loggedinUser = fullUser;
                                localStorage.setItem('logged_user', JSON.stringify(this.loggedinUser));
                                this.fetchRoles();
                                res(true);
                            },
                            error: (err) => {
                                console.error('Failed to fetch full user profile', err);
                                // Fallback to basic user
                                this.loggedinUser = basicUser;
                                localStorage.setItem('logged_user', JSON.stringify(this.loggedinUser));
                                this.fetchRoles();
                                res(true);
                            }
                        });
                    } else {
                        this.loggedinUser = basicUser;
                        localStorage.setItem('logged_user', JSON.stringify(this.loggedinUser));
                        this.fetchRoles();
                        res(true);
                    }
                },
                error: (err) => {
                    console.log(err);
                    let message = 'Login failed';
                    if (err.error) {
                        message = Array.isArray(err.error.message)
                            ? err.error.message.join(', ')
                            : err.error.message || err.error.error || message;
                    }
                    rej(message);
                }
            });
        });
    }

    onRegister(params: any) {
        return new Promise((res, rej) => {
            // Ensure payload has 'name' which matches Better Auth requirement if configured
            // Our previous register params had firstName, lastName etc.
            // Better Auth standard schema often expects 'name', 'email', 'password'.
            // We might need to adjust params or rely on 'additionalFields' in Better Auth config.
            
            const payload = {
                ...params,
                email: params.email || params.username, // Ensure email is present
                name: params.name || `${params.firstName || ''} ${params.lastName || ''}`.trim() || params.username
            };

            this.http?.post(this.urlRegister, payload).subscribe({
                next: (resp: any) => {
                    res(resp);
                },
                error: (err) => {
                    let message = 'Registration failed';
                    if (err.error) {
                        message = Array.isArray(err.error.message)
                            ? err.error.message.join(', ')
                            : err.error.message || err.error.error || message;
                    }
                    rej(message);
                }
            });
        });
    }

    onVerify(params: any) {
        return new Promise((res, rej) => {
            this.http?.post(this.urlVerify, params).subscribe({
                next: (resp: any) => {
                    res(resp);
                },
                error: (err) => {
                    let message = 'Verification failed';
                    if (err.error) {
                        message = Array.isArray(err.error.message)
                            ? err.error.message.join(', ')
                            : err.error.message || err.error.error || message;
                    }
                    rej(message);
                }
            });
        });
    }

    onResendCode(params: any) {
        return new Promise((res, rej) => {
            this.http?.post(this.urlResendCode, params).subscribe({
                next: (resp: any) => {
                    res(resp);
                },
                error: (err) => {
                    let message = 'Failed to resend code';
                    if (err.error) {
                        message = Array.isArray(err.error.message)
                            ? err.error.message.join(', ')
                            : err.error.message || err.error.error || message;
                    }
                    rej(message);
                }
            });
        });
    }

    fetchRoles() {
        this.userRolesConnection.findAll().subscribe({
            next: (res) => {
                localStorage.setItem('roles', JSON.stringify(res));
            }
        });
    }

    onLogout() {
        this.http?.post(this.urlLogout, {}).subscribe({
            next: () => {
                this.clearSession();
            },
            error: () => {
                this.clearSession();
            }
        });
    }

    private clearSession() {
        localStorage.removeItem('token'); // Use 'token' consistent with onLogin
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('logged_user');
        localStorage.removeItem('roles');
        this.loggedinUser = <User>{};
        this.router.navigate(['/auth/login']);
    }

    getPayload() {
        if (this.loggedinUser && this.loggedinUser.id) {
            return this.loggedinUser;
        }

        const userStr = localStorage.getItem('logged_user');
        if (userStr) {
             this.loggedinUser = JSON.parse(userStr);
             return this.loggedinUser;
        }
        return null;
    }

    isLoggedIn() {
        const userStr = localStorage.getItem('logged_user');
        return !!userStr;
    }

    isLoggedOut() {
        return !this.isLoggedIn();
    }

    isAdministrator() {
        const payload = this.getPayload();
        if (!payload) return false;

        // Check for admin role/type. 
        // Handles both string and number
        // 2 might be legacy user/admin, 3 is definitely Administrator based on UserTypes enum
        if (Number(payload.role) === 2 || Number(payload.type) === 2 || Number(payload.type) === 3) return true;
        
        return false;
    }

    private validateToken(value: any) {
        return value && value.length ? true : false;
    }

    private getToken() {
        return localStorage.getItem('token') || '';
    }
}
