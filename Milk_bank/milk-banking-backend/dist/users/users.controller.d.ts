import type { UserSession } from '@thallesp/nestjs-better-auth';
export declare class UsersController {
    getProfile(session: UserSession): Promise<{
        user: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            email: string;
            emailVerified: boolean;
            name: string;
            image?: string | null | undefined;
        } & {
            role?: string | string[];
        };
        session: {
            id: string;
            expiresAt: Date;
        };
    }>;
    getPublicInfo(): Promise<{
        message: string;
        appName: string;
    }>;
    getOptionalAuth(session: UserSession): Promise<{
        authenticated: boolean;
        user: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            email: string;
            emailVerified: boolean;
            name: string;
            image?: string | null | undefined;
        } & {
            role?: string | string[];
        };
    }>;
    getAdminDashboard(session: UserSession): Promise<{
        message: string;
        user: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            email: string;
            emailVerified: boolean;
            name: string;
            image?: string | null | undefined;
        } & {
            role?: string | string[];
        };
    }>;
    getStaffInfo(session: UserSession): Promise<{
        message: string;
        user: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            email: string;
            emailVerified: boolean;
            name: string;
            image?: string | null | undefined;
        } & {
            role?: string | string[];
        };
    }>;
    getDonorProfile(session: UserSession): Promise<{
        message: string;
        user: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            email: string;
            emailVerified: boolean;
            name: string;
            image?: string | null | undefined;
        } & {
            role?: string | string[];
        };
    }>;
}
