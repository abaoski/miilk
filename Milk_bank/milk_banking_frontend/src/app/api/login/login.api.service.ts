import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
// import { JwtHelperService } from '@auth0/angular-jwt'; // Removed JWT dependency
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
    apiLogin: string;
    apiLogout: string;
    apiProfile: string;
    apiForceChangePassword: string;
    apiForgotPassword: string;

    _user!: any;
    loggedinUser!: any; // Changed to any to support backend response structure

    // jwtHelper = new JwtHelperService();

    constructor(
        private userRolesConnection: UserRolesApi,
        private router: Router,
        private apiMain: ApiMainEndpointService,
        private httpClient: HttpClient // Inject directly
    ) {
        this.http = httpClient;
        this.apiLogin = apiMain.urlAuthLogin;
        this.apiLogout = apiMain.urlAuthLogout;
        this.apiProfile = apiMain.urlUserProfile;
        this.apiForceChangePassword = apiMain.urlForceChangePassword;
        this.apiForgotPassword = apiMain.urlForgotPassword;
    }

    onLogin(params: any) {
        return new Promise((res, rej) => {
            // Add withCredentials: true for cookies
            this.http?.post(this.apiLogin, params, { withCredentials: true }).subscribe({
                next: async (resp: any) => {
                    // Better-Auth might return session/user in response, but let's fetch profile to be sure
                    
                    if (this.http) {
                        try {
                            const profile: any = await firstValueFrom(
                                this.http.get(this.apiProfile, { withCredentials: true })
                            );
                            this._user = profile.user || profile; // Handle { user: ... } or just user object
                        } catch (e) {
                            rej('Failed to fetch user profile');
                            return;
                        }
                    } else {
                        rej('HTTP client is not initialized');
                        return;
                    }

                    // Map backend user to frontend expected structure (best effort)
                    this.loggedinUser = {
                        id: this._user.id,
                        name: this._user.name,
                        email: this._user.email,
                        role: this._user.role,
                        mustChangePassword: this._user.mustChangePassword,
                        ...this._user
                    };

                    localStorage.setItem('logged_user', JSON.stringify(this.loggedinUser));
                    // No token to store

                    // this.fetchRoles(); // backend might not need this if roles are in user object

                    res(this.loggedinUser);
                },
                error: (err) => {
                    console.log(err);
                    rej(err);
                }
            });
        });
    }

    onLoginWithGoogle() {
        return new Promise((res, rej) => {
            this.http?.post(this.apiMain.urlAuthSocial, { 
                provider: 'google',
                callbackURL: window.location.origin // Redirect back to app
            }, { withCredentials: true }).subscribe({
                next: (resp: any) => {
                    if (resp.url) {
                        window.location.href = resp.url; // Redirect to Google
                        res(true);
                    } else {
                        rej('No redirect URL returned');
                    }
                },
                error: (err) => {
                    rej(err);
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
        console.log('Logging out...', this.apiLogout);
        if (!this.http) {
            console.error('HTTP client not initialized');
            this.clearSession();
            return;
        }

        this.http.post(this.apiLogout, {}, { withCredentials: true }).subscribe({
            next: () => {
                console.log('Logout successful');
                this.clearSession();
            },
            error: (err) => {
                console.error('Logout error', err);
                this.clearSession();
            }
        });
    }

    forceChangePassword(payload: any) {
        return new Promise((resolve, reject) => {
            this.http?.post(this.apiForceChangePassword, payload, { withCredentials: true }).subscribe({
                next: (res) => {
                    resolve(res);
                },
                error: (err) => {
                    reject(err);
                }
            });
        });
    }

    forgotPassword(email: string) {
        return new Promise((resolve, reject) => {
            this.http?.post(this.apiForgotPassword, { email }).subscribe({
                next: (res) => {
                    resolve(res);
                },
                error: (err) => {
                    reject(err);
                }
            });
        });
    }
    
    private clearSession() {
        localStorage.removeItem('logged_user');
        localStorage.removeItem('access_token'); // Cleanup old stuff
        this.loggedinUser = null;
        this.router.navigate(['login']);
    }

    getPayload() {
        if (this.loggedinUser) {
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
        // Simple check for local user object. 
        // Real validation happens on API calls (401 triggers logout via interceptor usually)
        return !!this.getPayload();
    }

    isLoggedOut() {
        return !this.isLoggedIn();
    }

    isAdministrator() {
        const user = this.getPayload();
        return user && user.role === 'Admin'; // Adjust based on your backend enum
    }

    async refreshProfile() {
        if (!this.http) return;
        try {
            const profile: any = await firstValueFrom(
                this.http.get(this.apiProfile, { withCredentials: true })
            );
            this._user = profile.user || profile;
             this.loggedinUser = {
                id: this._user.id,
                name: this._user.name,
                email: this._user.email,
                role: this._user.role,
                mustChangePassword: this._user.mustChangePassword,
                ...this._user
            };
            localStorage.setItem('logged_user', JSON.stringify(this.loggedinUser));
            return this.loggedinUser;
        } catch (e) {
            console.error('Failed to refresh profile', e);
            throw e;
        }
    }
}
