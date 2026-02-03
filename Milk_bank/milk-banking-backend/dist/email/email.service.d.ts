import { UserRole } from '../common/enums/user-role.enum';
interface StaffWelcomeEmailData {
    email: string;
    firstName: string;
    lastName: string;
    temporaryPassword: string;
    role: UserRole;
}
interface PasswordResetEmailData {
    email: string;
    firstName: string;
    lastName: string;
    temporaryPassword: string;
}
export declare class EmailService {
    private transporter;
    constructor();
    private getRecipient;
    sendStaffWelcomeEmail(data: StaffWelcomeEmailData): Promise<void>;
    sendPasswordResetEmail(data: PasswordResetEmailData): Promise<void>;
}
export {};
