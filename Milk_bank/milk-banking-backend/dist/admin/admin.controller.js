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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const nestjs_better_auth_1 = require("@thallesp/nestjs-better-auth");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const admin_service_1 = require("./admin.service");
const create_staff_dto_1 = require("./dto/create-staff.dto");
let AdminController = class AdminController {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    async createStaff(createStaffDto, session) {
        return this.adminService.createStaffAccount(createStaffDto, session.user.id);
    }
    async getAllStaff(session) {
        return this.adminService.getAllStaff(session.user.id);
    }
    async deactivateStaff(userId) {
        return this.adminService.deactivateStaff(userId);
    }
    async reactivateStaff(userId) {
        return this.adminService.reactivateStaff(userId);
    }
    async resetPassword(userId) {
        return this.adminService.resetStaffPassword(userId);
    }
    async getDashboardStats() {
        return this.adminService.getDashboardStats();
    }
    async getNextStaffCode() {
        const code = await this.adminService.generateNextStaffCode();
        return { code };
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Post)('staff'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new staff account' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'The staff account has been successfully created.' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, nestjs_better_auth_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_staff_dto_1.CreateStaffDto, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createStaff", null);
__decorate([
    (0, common_1.Get)('staff'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all staff members' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of all staff members.' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ADMIN, user_role_enum_1.UserRole.MILK_BANK_STAFF, user_role_enum_1.UserRole.LACTATION_CONSULTANT, user_role_enum_1.UserRole.LAB_TECHNICIAN, user_role_enum_1.UserRole.AUDITOR),
    __param(0, (0, nestjs_better_auth_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllStaff", null);
__decorate([
    (0, common_1.Patch)('staff/:userId/deactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate a staff member' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'The staff member has been deactivated.' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deactivateStaff", null);
__decorate([
    (0, common_1.Patch)('staff/:userId/reactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Reactivate a staff member' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'The staff member has been reactivated.' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "reactivateStaff", null);
__decorate([
    (0, common_1.Post)('staff/:userId/reset-password'),
    (0, swagger_1.ApiOperation)({ summary: 'Reset staff password' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'A new temporary password has been generated and sent via email.' }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.Get)('dashboard-stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get dashboard statistics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Dashboard statistics.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDashboardStats", null);
__decorate([
    (0, common_1.Get)('next-staff-code'),
    (0, swagger_1.ApiOperation)({ summary: 'Get next available staff code' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Next staff code.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getNextStaffCode", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(nestjs_better_auth_1.AuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ADMIN),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map