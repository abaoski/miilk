import { Component, OnInit } from '@angular/core';
import { RippleModule } from 'primeng/ripple';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { DashboardApiService } from '../../../api/dashboard/dashboard.api.service';

@Component({
    standalone: true,
    selector: 'app-recent-sales-widget',
    imports: [CommonModule, TableModule, ButtonModule, RippleModule],
    template: `<div class="card !mb-8">
        <div class="font-semibold text-xl mb-4">Recent Users</div>
        <p-table [value]="users" [paginator]="false" [rows]="5" responsiveLayout="scroll">
            <ng-template #header>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                </tr>
            </ng-template>
            <ng-template #body let-user>
                <tr>
                    <td>{{ user.name }}</td>
                    <td>{{ user.email }}</td>
                    <td>
                        <span [class]="'customer-badge status-' + (user.role ? user.role.toLowerCase() : '')">{{ user.role }}</span>
                    </td>
                    <td>{{ user.createdAt | date }}</td>
                </tr>
            </ng-template>
        </p-table>
    </div>`
})
export class RecentSalesWidget implements OnInit {
    users: any[] = [];

    constructor(private dashboardApiService: DashboardApiService) {}

    ngOnInit() {
        this.dashboardApiService.getStats().then((res: any) => {
            if (res.recentUsers) {
                this.users = res.recentUsers;
            }
        });
    }
}
