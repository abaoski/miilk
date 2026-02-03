import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({
    providedIn: 'root'
})
export class ManageUserAccountApi {
    api: string;
    http: HttpClient;

    constructor(apiMes: ApiMainEndpointService) {
        this.api = apiMes.urlManageUserAccount;
        this.http = apiMes.http;
    }

    findAll() {
        return this.http.get(this.api, { withCredentials: true });
    }

    findOneById(id: string) {
        return this.http.get(`${this.api}/${id}`, { withCredentials: true });
    }

    create(body: any) {
        return this.http.post(this.api, body, { withCredentials: true });
    }

    createNewPassword(body: any) {
        // Backend: POST admin/staff/:userId/reset-password
        // Frontend passed { id: userId, ... } usually
        const userId = body.id || body.userId;
        return this.http.post(`${this.api}/${userId}/reset-password`, {}, { withCredentials: true });
    }

    update(body: any) {
        // Backend: PATCH admin/staff/:userId/deactivate or reactivate
        // This is a bit complex as frontend might send full update object
        // For now let's assume we are updating status primarily
        const { id, isActive, ...rest } = body;
        
        if (isActive === false) {
             return this.http.patch(`${this.api}/${id}/deactivate`, {}, { withCredentials: true });
        } else if (isActive === true) {
             return this.http.patch(`${this.api}/${id}/reactivate`, {}, { withCredentials: true });
        }
        
        return this.http.patch(`${this.api}/${id}`, rest, { withCredentials: true });
    }

    delete(id: string) {
        // Backend usually handles this via deactivation
        return this.http.patch(`${this.api}/${id}/deactivate`, {}, { withCredentials: true });
    }

    getNextCode() {
        const url = this.api.replace('/staff', '/next-staff-code');
        return this.http.get<{code: string}>(url, { withCredentials: true });
    }
}
