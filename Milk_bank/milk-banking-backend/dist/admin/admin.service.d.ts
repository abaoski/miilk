import { EmailService } from '../email/email.service';
import { CreateStaffDto } from './dto/create-staff.dto';
export declare class AdminService {
    private emailService;
    private pool;
    constructor(emailService: EmailService);
    createStaffAccount(createStaffDto: CreateStaffDto, createdByUserId: string): Promise<any>;
    generateNextStaffCode(): Promise<string>;
    getAllStaff(requesterId: string): Promise<any[]>;
    deactivateStaff(userId: string): Promise<any>;
    private logAudit;
    reactivateStaff(userId: string): Promise<any>;
    resetStaffPassword(userId: string): Promise<any>;
    createInitialAdmin(email: string, password: string): Promise<any>;
    getDashboardStats(): Promise<any>;
    getUserRoles(): Promise<any[]>;
    getUserForms(): Promise<any[]>;
}
