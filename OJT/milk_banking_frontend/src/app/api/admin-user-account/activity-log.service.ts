import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';

@Injectable({
    providedIn: 'root'
})
export class ActivityLogApi {
    api: string;
    http: HttpClient;

    constructor(apiMes: ApiMainEndpointService) {
        this.api = apiMes.urlActivityLogs;
        this.http = apiMes.http;
    }

    findAll() {
        return this.http.get(this.api);
    }

    create(body: any) {
        return this.http.post(this.api, body);
    }
}
