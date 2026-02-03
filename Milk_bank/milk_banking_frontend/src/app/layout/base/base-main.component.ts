import { Component } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';

interface IUserPayload {
    name: string;
    role: number;
    sub: string;
    username: string;
}

@Component({
    selector: 'base-main-page',
    template: `<p>Base Main Page Component Works</p>`,
    styles: []
})
export abstract class BaseMainComponent {
    // jwtHelper = new JwtHelperService(); // Removed JWT

    userPayload: IUserPayload = <IUserPayload>{};

    constructor() {
        const userStr = localStorage.getItem('logged_user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                this.userPayload.name = user.name || user.firstName || 'User';
                this.userPayload.username = user.email || '';
                // Add other fields as needed
            } catch (e) {
                console.error('Error parsing logged_user', e);
            }
        }
    }

    fnValidRouteValidator(routeName: string): boolean {
        // For now, allow everything for Admin
        const userStr = localStorage.getItem('logged_user');
        if (userStr) {
            const user = JSON.parse(userStr);
            if (user.role === 'Admin') return true;
        }
        return true; // Default to visible for now
    }

    fnValidParentRouteValidator(routeName: string): boolean {
        // Same logic for parent routes
        return this.fnValidRouteValidator(routeName);
    }
}
