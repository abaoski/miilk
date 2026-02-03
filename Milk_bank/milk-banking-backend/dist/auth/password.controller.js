"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const nestjs_better_auth_1 = require("@thallesp/nestjs-better-auth");
const promise_1 = require("mysql2/promise");
const bcrypt = __importStar(require("bcrypt"));
const password_generator_util_1 = require("../common/utils/password-generator.util");
const email_service_1 = require("../email/email.service");
class ForceChangePasswordDto {
    email;
    currentPassword;
    newPassword;
    confirmPassword;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'user@example.com', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ForceChangePasswordDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'OldPassword123!', required: false }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ForceChangePasswordDto.prototype, "currentPassword", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'NewPassword123!' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(12),
    (0, class_validator_1.Matches)(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=\[\]{}|\\:;"'<>,.\/])/, {
        message: 'Password must contain uppercase, lowercase, number, and special character',
    }),
    __metadata("design:type", String)
], ForceChangePasswordDto.prototype, "newPassword", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'NewPassword123!' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ForceChangePasswordDto.prototype, "confirmPassword", void 0);
class ForgotPasswordDto {
    email;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'user@example.com' }),
    __metadata("design:type", String)
], ForgotPasswordDto.prototype, "email", void 0);
let PasswordController = class PasswordController {
    emailService;
    pool;
    constructor(emailService) {
        this.emailService = emailService;
        this.pool = (0, promise_1.createPool)({
            host: process.env.DB_HOST,
            port: parseInt(process.env.DB_PORT || '3306'),
            user: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_DATABASE,
        });
    }
    async forgotPassword(dto) {
        const { email } = dto;
        try {
            const [users] = await this.pool.query('SELECT id, email, firstName, lastName FROM user WHERE email = ?', [email]);
            if (users.length === 0) {
                return {
                    message: 'If the email exists, a password reset instruction has been sent.',
                };
            }
            const user = users[0];
            const temporaryPassword = password_generator_util_1.PasswordGenerator.generateMemorable();
            const hashedPassword = await bcrypt.hash(temporaryPassword, 12);
            await this.pool.query('UPDATE account SET password = ?, updatedAt = NOW() WHERE userId = ? AND providerId = ?', [hashedPassword, user.id, 'credential']);
            await this.pool.query('UPDATE user SET mustChangePassword = ?, lastPasswordChangeRequired = NOW(), updatedAt = NOW() WHERE id = ?', [true, user.id]);
            await this.pool.query('DELETE FROM session WHERE userId = ?', [user.id]);
            await this.emailService.sendPasswordResetEmail({
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                temporaryPassword,
            });
            return {
                message: 'If the email exists, a password reset instruction has been sent.',
                temporaryPassword,
            };
        }
        catch (error) {
            console.error('Error in forgot password:', error);
            throw new common_1.BadRequestException('Failed to process password reset request');
        }
    }
    async forceChangePassword(session, dto) {
        const { newPassword, confirmPassword } = dto;
        const userId = session.user.id;
        if (newPassword !== confirmPassword) {
            throw new common_1.BadRequestException('New passwords do not match');
        }
        if (newPassword.length < 12) {
            throw new common_1.BadRequestException('Password must be at least 12 characters long');
        }
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=\[\]{}|\\:;"'<>,.\/])/;
        if (!passwordRegex.test(newPassword)) {
            throw new common_1.BadRequestException('Password must contain uppercase, lowercase, number, and special character');
        }
        try {
            const hashedPassword = await bcrypt.hash(newPassword, 12);
            await this.pool.query('UPDATE account SET password = ?, updatedAt = NOW() WHERE userId = ? AND providerId = ?', [hashedPassword, userId, 'credential']);
            await this.pool.query('UPDATE user SET mustChangePassword = false WHERE id = ?', [userId]);
            return {
                message: 'Password changed successfully. Please login with your new password.',
            };
        }
        catch (error) {
            if (error instanceof common_1.BadRequestException || error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            throw new common_1.BadRequestException('Failed to change password');
        }
    }
    async changePasswordAuthenticated(session, currentPassword, newPassword, confirmPassword) {
        if (newPassword !== confirmPassword) {
            throw new common_1.BadRequestException('New passwords do not match');
        }
        if (newPassword.length < 12) {
            throw new common_1.BadRequestException('Password must be at least 12 characters long');
        }
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=\[\]{}|\\:;"'<>,.\/])/;
        if (!passwordRegex.test(newPassword)) {
            throw new common_1.BadRequestException('Password must contain uppercase, lowercase, number, and special character');
        }
        const userId = session.user.id;
        const [accounts] = await this.pool.query('SELECT password FROM account WHERE userId = ? AND providerId = ?', [userId, 'credential']);
        if (accounts.length === 0) {
            throw new common_1.BadRequestException('Account not found');
        }
        const isValid = await bcrypt.compare(currentPassword, accounts[0].password);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Invalid current password');
        }
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        await this.pool.query('UPDATE account SET password = ?, updatedAt = NOW() WHERE userId = ? AND providerId = ?', [hashedPassword, userId, 'credential']);
        await this.pool.query('UPDATE user SET passwordChangedAt = NOW(), updatedAt = NOW() WHERE id = ?', [userId]);
        await this.pool.query('DELETE FROM session WHERE userId = ? AND id != ?', [userId, session.session.id]);
        return {
            message: 'Password changed successfully',
        };
    }
};
exports.PasswordController = PasswordController;
__decorate([
    (0, common_1.Post)('forgot-password'),
    (0, nestjs_better_auth_1.AllowAnonymous)(),
    (0, swagger_1.ApiOperation)({ summary: 'Request password reset via email' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'If the email exists, a new temporary password has been sent.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ForgotPasswordDto]),
    __metadata("design:returntype", Promise)
], PasswordController.prototype, "forgotPassword", null);
__decorate([
    (0, common_1.Post)('force-change-password'),
    (0, common_1.UseGuards)(nestjs_better_auth_1.AuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Force password change' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Password changed successfully.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid password or mismatch.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Invalid credentials.' }),
    __param(0, (0, nestjs_better_auth_1.Session)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ForceChangePasswordDto]),
    __metadata("design:returntype", Promise)
], PasswordController.prototype, "forceChangePassword", null);
__decorate([
    (0, common_1.Post)('change-password-authenticated'),
    (0, common_1.UseGuards)(nestjs_better_auth_1.AuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Regular password change' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Password changed successfully.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid password or mismatch.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Invalid current password.' }),
    __param(0, (0, nestjs_better_auth_1.Session)()),
    __param(1, (0, common_1.Body)('currentPassword')),
    __param(2, (0, common_1.Body)('newPassword')),
    __param(3, (0, common_1.Body)('confirmPassword')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], PasswordController.prototype, "changePasswordAuthenticated", null);
exports.PasswordController = PasswordController = __decorate([
    (0, swagger_1.ApiTags)('Auth'),
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [email_service_1.EmailService])
], PasswordController);
//# sourceMappingURL=password.controller.js.map