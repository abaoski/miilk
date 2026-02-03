import type { UserSession } from '@thallesp/nestjs-better-auth';
import { EmailService } from '../email/email.service';
declare class ForceChangePasswordDto {
    email?: string;
    currentPassword?: string;
    newPassword: string;
    confirmPassword: string;
}
declare class ForgotPasswordDto {
    email: string;
}
export declare class PasswordController {
    private emailService;
    private pool;
    constructor(emailService: EmailService);
    forgotPassword(dto: ForgotPasswordDto): Promise<any>;
    forceChangePassword(session: UserSession, dto: ForceChangePasswordDto): Promise<any>;
    changePasswordAuthenticated(session: UserSession, currentPassword: string, newPassword: string, confirmPassword: string): Promise<any>;
}
export {};
