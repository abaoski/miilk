"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const nestjs_better_auth_1 = require("@thallesp/nestjs-better-auth");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const user_role_enum_1 = require("../common/enums/user-role.enum");
let UsersController = class UsersController {
    async getProfile(session) {
        return {
            user: session.user,
            session: {
                id: session.session.id,
                expiresAt: session.session.expiresAt,
            },
        };
    }
    async getPublicInfo() {
        return {
            message: 'This is a public endpoint',
            appName: 'Milk Banking System',
        };
    }
    async getOptionalAuth(session) {
        return {
            authenticated: !!session,
            user: session?.user || null,
        };
    }
    async getAdminDashboard(session) {
        return {
            message: 'Admin Dashboard',
            user: session.user,
        };
    }
    async getStaffInfo(session) {
        return {
            message: 'Staff Information',
            user: session.user,
        };
    }
    async getDonorProfile(session) {
        return {
            message: 'Donor Profile',
            user: session.user,
        };
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Get)('me'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current user profile' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Current user profile retrieved successfully.' }),
    __param(0, (0, nestjs_better_auth_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Get)('public'),
    (0, nestjs_better_auth_1.AllowAnonymous)(),
    (0, swagger_1.ApiOperation)({ summary: 'Public route example' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Public information retrieved.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getPublicInfo", null);
__decorate([
    (0, common_1.Get)('optional'),
    (0, nestjs_better_auth_1.OptionalAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Optional auth route' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Information retrieved (with or without auth).' }),
    __param(0, (0, nestjs_better_auth_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getOptionalAuth", null);
__decorate([
    (0, common_1.Get)('admin/dashboard'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Admin dashboard' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Admin dashboard data.' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Forbidden.' }),
    __param(0, (0, nestjs_better_auth_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getAdminDashboard", null);
__decorate([
    (0, common_1.Get)('staff/info'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ADMIN, user_role_enum_1.UserRole.MILK_BANK_STAFF, user_role_enum_1.UserRole.LACTATION_CONSULTANT),
    (0, swagger_1.ApiOperation)({ summary: 'Staff information' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Staff information retrieved.' }),
    __param(0, (0, nestjs_better_auth_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getStaffInfo", null);
__decorate([
    (0, common_1.Get)('donor/profile'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.DONOR_SELF_SERVICE),
    (0, swagger_1.ApiOperation)({ summary: 'Donor profile' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Donor profile retrieved.' }),
    __param(0, (0, nestjs_better_auth_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getDonorProfile", null);
exports.UsersController = UsersController = __decorate([
    (0, swagger_1.ApiTags)('Users'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)(nestjs_better_auth_1.AuthGuard, roles_guard_1.RolesGuard)
], UsersController);
//# sourceMappingURL=users.controller.js.map