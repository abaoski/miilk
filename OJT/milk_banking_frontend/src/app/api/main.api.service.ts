import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export class ApiMainEndpointService {
    private urlBase = environment.apiUrl;

    constructor(public http: HttpClient) { }

    urlAuthLogin: string = `${this.urlBase}${'auth/sign-in/email'}`;
    urlAuthRegister: string = `${this.urlBase}${'auth/sign-up/email'}`;
    urlAuthVerify: string = `${this.urlBase}${'auth/verify'}`;
    urlAuthResendCode: string = `${this.urlBase}${'auth/resend-code'}`;
    urlAuthRefresh: string = `${this.urlBase}${'auth/refresh'}`;
    urlAuthLogout: string = `${this.urlBase}${'auth/sign-out'}`;

    //region Admin User Account

    urlUserFormAndModules: string = `${this.urlBase}${'setup-user-forms'}`;

    urlUserRoleSetup: string = `${this.urlBase}${'setup-user-roles'}`;

    urlManageUserAccount: string = `${this.urlBase}${'setup-user'}`;

    urlActivityLogs: string = `${this.urlBase}${'activity-logs'}`;
}
