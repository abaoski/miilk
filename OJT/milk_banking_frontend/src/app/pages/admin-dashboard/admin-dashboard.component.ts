import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressBarModule } from 'primeng/progressbar';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { TooltipModule } from 'primeng/tooltip';
import { Subscription } from 'rxjs';
import { ManageUserAccountApi } from '../../api/admin-user-account/manage-user-account.service';
import { ActivityLogApi } from '../../api/admin-user-account/activity-log.service';
import { ManageUserAccount, ManageUserAccountColumns } from '../../interface/admin-user-account/manage-user-account';
import { ActivityLog } from '../../interface/admin-user-account/activity-log';
import { EntryPageComponent } from '../../layout/base/entry-page.component';
import { ManageUserAccountNewComponent } from '../admin-user-account/manage-user-account/manage-user-account-new/manage-user-account-new.component';

@Component({
    selector: 'app-admin-dashboard',
    imports: [
        CommonModule,
        TableModule,
        ReactiveFormsModule,
        ProgressBarModule,
        ButtonModule,
        ToggleButtonModule,
        InputTextModule,
        ToastModule,
        TooltipModule,
        ConfirmDialogModule,
        TabViewModule,
        TagModule
    ],
    templateUrl: './admin-dashboard.component.html',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class AdminDashboardComponent extends EntryPageComponent implements OnInit {
    // User Management Data
    users: ManageUserAccount[] = [];
    userColumns = ManageUserAccountColumns;
    selectedUsers: ManageUserAccount[] = [];
    fetching = false;
    mySub!: Subscription;

    // Activity Logs Data
    activityLogs: ActivityLog[] = [];

    // Search
    globalFilter: string = '';

    constructor(
        private manageUserAccountConnection: ManageUserAccountApi,
        private activityLogService: ActivityLogApi,
        router: Router,
        activeRoute: ActivatedRoute,
        protected messageService: MessageService,
        protected confirmationService: ConfirmationService,
        public override dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
        this.mySub = new Subscription();
    }

    ngOnInit(): void {
        this.loadUsers();
        this.loadActivityLogs();
    }

    loadUsers() {
        this.fetching = true;
        this.manageUserAccountConnection.findAll().subscribe({
            next: (res) => {
                this.users = <ManageUserAccount[]>res;
                this.fetching = false;
            },
            error: (err) => {
                this.fetching = false;
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load users' });
            }
        });
    }

    loadActivityLogs() {
        this.activityLogService.findAll().subscribe({
            next: (res) => {
                this.activityLogs = <ActivityLog[]>res;
            },
            error: (err) => {
                // Fail silently or show error if needed
                console.error('Failed to load activity logs', err);
            }
        });
    }

    onCreateUser() {
        const ref = this.dialogService.open(ManageUserAccountNewComponent, {
            header: 'Create New User',
            width: '65vw',
            contentStyle: { 'max-height': '70vh', overflow: 'auto' },
            data: {
                formData: {},
                mode: 'new'
            }
        });

        ref.onClose.subscribe((result) => {
            if (result) {
                this.loadUsers();
                this.messageService.add({ severity: 'info', summary: 'Credentials Sent', detail: `Credentials sent to ${result.name}` });
                this.logActivity('Created User', result.name, 'New user registration');
            }
        });
    }

    override onEdit(user: ManageUserAccount) {
        const ref = this.dialogService.open(ManageUserAccountNewComponent, {
            header: 'Edit User',
            width: '65vw',
            contentStyle: { 'max-height': '70vh', overflow: 'auto' },
            data: {
                formData: { ...user },
                mode: 'edit'
            }
        });

        ref.onClose.subscribe((result) => {
            if (result) {
                this.loadUsers();
                this.logActivity('Updated User', user.name, 'Modified user details');
            }
        });
    }

    onDeactivate(user: ManageUserAccount) {
        this.confirmationService.confirm({
            message: `Are you sure you want to deactivate ${user.name}? This will archive their records.`,
            header: 'Confirm Deactivation',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                const updatedUser = { ...user, status: 'Inactive' };
                this.manageUserAccountConnection.update(updatedUser).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User deactivated successfully' });
                        this.loadUsers();
                        this.logActivity('Deactivated User', user.name, 'User deactivated and archived');
                    },
                    error: () => {
                        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to deactivate user' });
                    }
                });
            }
        });
    }

    logActivity(action: string, target: string, details: string) {
        const newLog: Partial<ActivityLog> = {
            user: 'Current Admin', // In real app, get from auth service
            action,
            target,
            timestamp: new Date(),
            details
        };
        
        this.activityLogService.create(newLog).subscribe({
            next: () => {
                this.loadActivityLogs();
            },
            error: (err) => {
                console.error('Failed to log activity', err);
            }
        });
    }

    getSeverity(status: string) {
        switch (status) {
            case 'Active':
                return 'success';
            case 'Inactive':
                return 'danger';
            case 'Pending':
                return 'warn';
            default:
                return 'info';
        }
    }
}
