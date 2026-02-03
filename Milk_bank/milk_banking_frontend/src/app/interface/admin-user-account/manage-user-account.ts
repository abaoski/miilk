import { UserRoles } from '../user/user-role';

export interface ManageUserAccount {
    id: string;
    code?: string;
    email?: string; // Added
    name: string;
    firstName?: string;
    lastName?: string;
    middleInitial?: string;
    username?: string;
    password?: string;
    type?: number | string; // Allow string for role
    role?: string; // Added
    phone?: string; // Added
    photo?: string; // Added
    level?: number;
    description?: string;
    status?: string;
    isActive?: boolean; // Added
    user_sequence?: number;
    // employee: IEmployee;
    userrole?: UserRoles;
}

export const ManageUserAccountColumns = [
    {
        columnDef: 'code',
        header: 'Code',
        cell: (element: ManageUserAccount) => element.code || '',
        type: 'String'
    },
    {
        columnDef: 'firstName',
        header: 'First Name',
        cell: (element: ManageUserAccount) => element.firstName || '',
        type: 'String'
    },
    {
        columnDef: 'middleInitial',
        header: 'M.I.',
        cell: (element: ManageUserAccount) => element.middleInitial || '',
        type: 'String'
    },
    {
        columnDef: 'lastName',
        header: 'Last Name',
        cell: (element: ManageUserAccount) => element.lastName || '',
        type: 'String'
    },
    {
        columnDef: 'username',
        header: 'Email',
        cell: (element: any) => element.email || element.username,
        type: 'String'
    },
    {
        columnDef: 'type',
        header: 'Type',
        cell: (element: any) => element.role || element.type,
        type: 'String'
    },
    {
        columnDef: 'level',
        header: 'Level',
        cell: (element: any) => {
             // Map role/type to level if possible
             const role = (element.role || element.type || '').toString().toLowerCase();
             if (role.includes('admin')) return '3';
             if (role.includes('user') || role.includes('staff')) return '2';
             if (role.includes('guest')) return '1';
             return element.level || '';
        },
        type: 'String'
    },
    {
        columnDef: 'roles',
        header: 'Roles',
        cell: (element: any) => element.role || element.userrole?.name || '',
        type: 'String'
    },
    {
        columnDef: 'status',
        header: 'Status',
        cell: (element: any) => element.isActive ? 'Active' : 'Inactive',
        type: 'Chip'
    },
    {
        columnDef: 'actions',
        header: 'Action',
        cell: () => '',
        type: 'Actions'
    }
];
