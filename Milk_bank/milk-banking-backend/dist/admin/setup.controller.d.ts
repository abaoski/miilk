import { AdminService } from './admin.service';
export declare class SetupController {
    private adminService;
    constructor(adminService: AdminService);
    getUserForms(): Promise<any[]>;
    getUserRoles(): Promise<any[]>;
}
