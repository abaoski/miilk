import { Injectable } from '@angular/core';
import { ApiMainEndpointService } from '../main.api.service';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export class DashboardApiService {
    apiDashboardStats: string;
    http: HttpClient;

    constructor(private apiMain: ApiMainEndpointService) {
        this.http = apiMain.http;
        this.apiDashboardStats = apiMain.urlDashboardStats;
    }

    getStats() {
        return new Promise((resolve, reject) => {
            this.http.get(this.apiDashboardStats, { withCredentials: true }).subscribe({
                next: (res) => {
                    resolve(res);
                },
                error: (err) => {
                    reject(err);
                }
            });
        });
    }
}
