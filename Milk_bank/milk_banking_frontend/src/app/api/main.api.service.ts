import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export class ApiMainEndpointService {
    private urlBase = environment.apiUrl;

    constructor(public http: HttpClient) {}

    // Auth (Better-Auth)
    urlAuthLogin: string = `${this.urlBase}api/auth/sign-in/email`;
    urlAuthLogout: string = `${this.urlBase}api/auth/sign-out`;
    urlAuthSocial: string = `${this.urlBase}api/auth/sign-in/social`;
    
    // Auth (Custom)
    urlForceChangePassword: string = `${this.urlBase}auth/force-change-password`;
    urlChangePassword: string = `${this.urlBase}auth/change-password-authenticated`;
    urlForgotPassword: string = `${this.urlBase}auth/forgot-password`;

    // Users
    urlUserProfile: string = `${this.urlBase}users/me`;

    // Dashboard
    urlDashboardStats: string = `${this.urlBase}admin/dashboard-stats`;

    //region Admin User Account
    
    urlUserFormAndModules: string = `${this.urlBase}setup-user-forms`;
    
    urlUserRoleSetup: string = `${this.urlBase}setup-user-roles`;
    
    // Connects to AdminController
    urlManageUserAccount: string = `${this.urlBase}admin/staff`;
}
