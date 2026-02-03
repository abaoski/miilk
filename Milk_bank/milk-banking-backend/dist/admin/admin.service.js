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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const promise_1 = require("mysql2/promise");
const bcrypt = __importStar(require("bcrypt"));
const uuid_1 = require("uuid");
const password_generator_util_1 = require("../common/utils/password-generator.util");
const email_service_1 = require("../email/email.service");
const user_role_enum_1 = require("../common/enums/user-role.enum");
let AdminService = class AdminService {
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
            waitForConnections: true,
            connectionLimit: 10,
        });
    }
    async createStaffAccount(createStaffDto, createdByUserId) {
        const { email, firstName, lastName, middleInitial, phone, role, code } = createStaffDto;
        if (role === user_role_enum_1.UserRole.ADMIN) {
            throw new common_1.BadRequestException('Admin accounts cannot be created through this endpoint');
        }
        const [existing] = await this.pool.query('SELECT id FROM user WHERE email = ?', [email]);
        if (existing.length > 0) {
            throw new common_1.ConflictException('Email address already exists');
        }
        if (code) {
            const [existingCode] = await this.pool.query('SELECT id FROM user WHERE code = ?', [code]);
            if (existingCode.length > 0) {
                throw new common_1.ConflictException(`Staff code '${code}' already exists`);
            }
        }
        const temporaryPassword = password_generator_util_1.PasswordGenerator.generateMemorable();
        const hashedPassword = await bcrypt.hash(temporaryPassword, 12);
        const userId = (0, uuid_1.v4)();
        const accountId = (0, uuid_1.v4)();
        const name = `${firstName} ${middleInitial ? middleInitial + ' ' : ''}${lastName}`;
        const userCode = code || await this.generateNextStaffCode();
        const userPhoto = createStaffDto.photo || 'default.png';
        const userLevel = createStaffDto.level || 2;
        try {
            await this.pool.query(`INSERT INTO user 
        (id, email, emailVerified, name, role, firstName, middleInitial, lastName, phone, photo, level, isActive, 
         mustChangePassword, createdBy, lastPasswordChangeRequired, code, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`, [
                userId,
                email,
                false,
                name,
                role,
                firstName,
                middleInitial || null,
                lastName,
                phone || null,
                userPhoto,
                userLevel,
                true,
                true,
                createdByUserId,
                null,
                userCode
            ]);
            await this.pool.query(`INSERT INTO account 
        (id, accountId, providerId, userId, password, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, NOW(), NOW())`, [accountId, email, 'credential', userId, hashedPassword]);
            await this.emailService.sendStaffWelcomeEmail({
                email,
                firstName,
                lastName,
                temporaryPassword,
                role,
            });
            return {
                message: 'Staff account created successfully',
                user: {
                    id: userId,
                    email,
                    name,
                    role,
                    mustChangePassword: true,
                    code: userCode
                },
                temporaryPassword,
            };
        }
        catch (error) {
            console.error('Error creating staff account:', error);
            throw new common_1.BadRequestException('Failed to create staff account');
        }
    }
    async generateNextStaffCode() {
        try {
            const [rows] = await this.pool.query("SELECT code FROM user WHERE code LIKE 'ST%' ORDER BY LENGTH(code) DESC, code DESC LIMIT 1");
            if (rows.length === 0) {
                return 'ST01';
            }
            const lastCode = rows[0].code;
            const numberPart = parseInt(lastCode.replace(/\D/g, ''));
            if (isNaN(numberPart)) {
                return 'ST01';
            }
            const nextNumber = numberPart + 1;
            return `ST${nextNumber.toString().padStart(2, '0')}`;
        }
        catch (error) {
            console.error('Error generating staff code:', error);
            return 'ST01';
        }
    }
    async getAllStaff(requesterId) {
        const [requesters] = await this.pool.query('SELECT level FROM user WHERE id = ?', [requesterId]);
        if (requesters.length === 0) {
            throw new common_1.BadRequestException('Requester not found');
        }
        const requesterLevel = requesters[0].level || 1;
        let sql = `
      SELECT 
        id, code, email, name, role, firstName, middleInitial, lastName, phone, 
        isActive, emailVerified, mustChangePassword, level,
        passwordChangedAt, createdAt, updatedAt
      FROM user
      WHERE role != 'DonorSelfService' AND isActive = 1
    `;
        if (requesterLevel < 3) {
            sql += ` AND level < 3`;
        }
        sql += ` ORDER BY createdAt DESC`;
        const [users] = await this.pool.query(sql);
        return users;
    }
    async deactivateStaff(userId) {
        console.log(`[AdminService] Attempting to deactivate user: ${userId}`);
        await this.logAudit(userId, 'DEACTIVATE', `User ${userId} deactivated (soft delete)`);
        try {
            const [result] = await this.pool.query('UPDATE user SET isActive = ?, updatedAt = NOW() WHERE id = ?', [false, userId]);
            console.log(`[AdminService] Deactivate UPDATE result:`, result);
            try {
                await this.pool.query('DELETE FROM session WHERE userId = ?', [userId]);
                console.log(`[AdminService] Sessions invalidated for user: ${userId}`);
            }
            catch (sessionError) {
                console.warn(`[AdminService] Failed to invalidate sessions (non-fatal):`, sessionError);
            }
            return { message: 'Staff member deactivated successfully (Archived)' };
        }
        catch (error) {
            console.error(`[AdminService] Error deactivating user ${userId}:`, error);
            throw new common_1.BadRequestException('Failed to deactivate user');
        }
    }
    async logAudit(userId, action, details) {
        console.log(`[AUDIT] [${new Date().toISOString()}] User: ${userId} | Action: ${action} | Details: ${details}`);
    }
    async reactivateStaff(userId) {
        await this.logAudit(userId, 'REACTIVATE', `User ${userId} reactivated`);
        await this.pool.query('UPDATE user SET isActive = ?, updatedAt = NOW() WHERE id = ?', [true, userId]);
        return { message: 'Staff member reactivated successfully' };
    }
    async resetStaffPassword(userId) {
        const temporaryPassword = password_generator_util_1.PasswordGenerator.generateMemorable();
        const hashedPassword = await bcrypt.hash(temporaryPassword, 12);
        const [users] = await this.pool.query('SELECT email, firstName, lastName, role FROM user WHERE id = ?', [userId]);
        if (users.length === 0) {
            throw new common_1.BadRequestException('User not found');
        }
        const user = users[0];
        await this.pool.query('UPDATE account SET password = ?, updatedAt = NOW() WHERE userId = ? AND providerId = ?', [hashedPassword, userId, 'credential']);
        await this.pool.query('UPDATE user SET mustChangePassword = ?, lastPasswordChangeRequired = NOW(), updatedAt = NOW() WHERE id = ?', [true, userId]);
        await this.pool.query('DELETE FROM session WHERE userId = ?', [userId]);
        await this.emailService.sendPasswordResetEmail({
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            temporaryPassword,
        });
        return {
            message: 'Password reset successfully. New temporary password sent to email.',
            temporaryPassword,
        };
    }
    async createInitialAdmin(email, password) {
        const [existing] = await this.pool.query('SELECT id FROM user WHERE email = ?', [email]);
        if (existing.length > 0) {
            throw new common_1.ConflictException('Admin already exists');
        }
        const userId = (0, uuid_1.v4)();
        const accountId = (0, uuid_1.v4)();
        const hashedPassword = await bcrypt.hash(password, 12);
        try {
            await this.pool.query(`INSERT INTO user (id, email, emailVerified, name, role, firstName, lastName, isActive, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`, [
                userId,
                email,
                true,
                'System Administrator',
                'Admin',
                'System',
                'Administrator',
                true,
            ]);
            await this.pool.query(`INSERT INTO account (id, accountId, providerId, userId, password, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, NOW(), NOW())`, [accountId, email, 'credential', userId, hashedPassword]);
            return { message: 'Initial admin created successfully' };
        }
        catch (error) {
            console.error('Error creating initial admin:', error);
            throw new common_1.BadRequestException('Failed to create initial admin');
        }
    }
    async getDashboardStats() {
        const [userStats] = await this.pool.query(`SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN role = 'Staff' THEN 1 ELSE 0 END) as staffCount,
        SUM(CASE WHEN role = 'User' THEN 1 ELSE 0 END) as userCount,
        SUM(CASE WHEN role = 'Admin' THEN 1 ELSE 0 END) as adminCount,
        SUM(CASE WHEN isActive = 1 THEN 1 ELSE 0 END) as activeCount
      FROM user`);
        const [recentUsers] = await this.pool.query(`SELECT id, name, email, role, createdAt 
       FROM user 
       ORDER BY createdAt DESC 
       LIMIT 5`);
        return {
            counts: userStats[0],
            recentUsers
        };
    }
    async getUserRoles() {
        try {
            const [roles] = await this.pool.query('SELECT * FROM user_roles');
            return roles;
        }
        catch (error) {
            console.error('Error fetching user roles:', error);
            return [];
        }
    }
    async getUserForms() {
        try {
            const [forms] = await this.pool.query('SELECT * FROM user_forms');
            return forms;
        }
        catch (error) {
            console.error('Error fetching user forms:', error);
            return [];
        }
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [email_service_1.EmailService])
], AdminService);
//# sourceMappingURL=admin.service.js.map