import { UserRole } from '../../common/enums/user-role.enum';
export declare class CreateStaffDto {
    email: string;
    firstName: string;
    lastName: string;
    middleInitial?: string;
    code?: string;
    phone?: string;
    photo?: string;
    level?: number;
    role: UserRole;
}
