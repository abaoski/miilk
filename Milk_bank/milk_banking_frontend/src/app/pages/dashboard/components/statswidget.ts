import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardApiService } from '../../../api/dashboard/dashboard.api.service';

@Component({
    standalone: true,
    selector: 'app-stats-widget',
    imports: [CommonModule],
    template: `
        <div class="col-span-12 lg:col-span-6 xl:col-span-3">
            <div class="card mb-0">
                <div class="flex justify-between mb-4">
                    <div>
                        <span class="block text-muted-color font-medium mb-4">Total Users</span>
                        <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ stats?.counts?.userCount || 0 }}</div>
                    </div>
                    <div class="flex items-center justify-center bg-blue-100 dark:bg-blue-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                        <i class="pi pi-users text-blue-500 !text-xl"></i>
                    </div>
                </div>
                <span class="text-primary font-medium">{{ stats?.counts?.total || 0 }} </span>
                <span class="text-muted-color">total accounts</span>
            </div>
        </div>
        <div class="col-span-12 lg:col-span-6 xl:col-span-3">
            <div class="card mb-0">
                <div class="flex justify-between mb-4">
                    <div>
                        <span class="block text-muted-color font-medium mb-4">Staff</span>
                        <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ stats?.counts?.staffCount || 0 }}</div>
                    </div>
                    <div class="flex items-center justify-center bg-orange-100 dark:bg-orange-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                        <i class="pi pi-id-card text-orange-500 !text-xl"></i>
                    </div>
                </div>
                <span class="text-primary font-medium">Active </span>
                <span class="text-muted-color">staff members</span>
            </div>
        </div>
        <div class="col-span-12 lg:col-span-6 xl:col-span-3">
            <div class="card mb-0">
                <div class="flex justify-between mb-4">
                    <div>
                        <span class="block text-muted-color font-medium mb-4">Admins</span>
                        <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ stats?.counts?.adminCount || 0 }}</div>
                    </div>
                    <div class="flex items-center justify-center bg-cyan-100 dark:bg-cyan-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                        <i class="pi pi-shield text-cyan-500 !text-xl"></i>
                    </div>
                </div>
                <span class="text-primary font-medium">System </span>
                <span class="text-muted-color">administrators</span>
            </div>
        </div>
        <div class="col-span-12 lg:col-span-6 xl:col-span-3">
            <div class="card mb-0">
                <div class="flex justify-between mb-4">
                    <div>
                        <span class="block text-muted-color font-medium mb-4">Active Accounts</span>
                        <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ stats?.counts?.activeCount || 0 }}</div>
                    </div>
                    <div class="flex items-center justify-center bg-purple-100 dark:bg-purple-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                        <i class="pi pi-check-circle text-purple-500 !text-xl"></i>
                    </div>
                </div>
                <span class="text-primary font-medium">Verified </span>
                <span class="text-muted-color">users</span>
            </div>
        </div>`
})
export class StatsWidget implements OnInit {
    stats: any = {};

    constructor(private dashboardApiService: DashboardApiService) {}

    ngOnInit() {
        this.dashboardApiService.getStats().then((res: any) => {
            this.stats = res;
        });
    }
}

