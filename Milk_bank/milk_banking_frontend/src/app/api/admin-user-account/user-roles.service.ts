import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({
    providedIn: 'root'
})
export class UserRolesApi {
    api: string;
    http: HttpClient;

    constructor(apiMes: ApiMainEndpointService) {
        this.api = apiMes.urlUserRoleSetup;
        this.http = apiMes.http;
    }

    findAll() {
        return this.http.get<any[]>(this.api, { withCredentials: true });
    }

    findOneById(id: string) {
        return this.http.get(`${this.api}/${id}`, { withCredentials: true });
    }

    create(body: any) {
        return this.http.post(this.api, body, { withCredentials: true });
    }

    createUserRoleForm(body: any) {
        return this.http.post(`${this.api}/user-role-forms`, body, { withCredentials: true });
    }

    update(body: any) {
        const { id, ...rest } = body;
        return this.http.patch(`${this.api}/${id}`, rest, { withCredentials: true });
    }

    delete(id: string) {
        return this.http.delete(`${this.api}/${id}`, { withCredentials: true });
    }

    deleteUserRolesForms(id: string) {
        return this.http.delete(`${this.api}/user-role-forms/${id}`, { withCredentials: true });
    }
}
