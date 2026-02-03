import type { UserSession } from '@thallesp/nestjs-better-auth';
import { AdminService } from './admin.service';
import { CreateStaffDto } from './dto/create-staff.dto';
export declare class AdminController {
    private adminService;
    constructor(adminService: AdminService);
    createStaff(createStaffDto: CreateStaffDto, session: UserSession): Promise<any>;
    getAllStaff(session: UserSession): Promise<any[]>;
    deactivateStaff(userId: string): Promise<any>;
    reactivateStaff(userId: string): Promise<any>;
    resetPassword(userId: string): Promise<any>;
    getDashboardStats(): Promise<any>;
    getNextStaffCode(): Promise<{
        code: string;
    }>;
}
