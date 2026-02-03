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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordChangeRequiredMiddleware = void 0;
const common_1 = require("@nestjs/common");
const promise_1 = require("mysql2/promise");
let PasswordChangeRequiredMiddleware = class PasswordChangeRequiredMiddleware {
    pool;
    constructor() {
        this.pool = (0, promise_1.createPool)({
            host: process.env.DB_HOST,
            port: parseInt(process.env.DB_PORT || '3306'),
            user: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_DATABASE,
        });
    }
    async use(req, res, next) {
        const publicPaths = [
            '/api/auth/sign-in',
            '/api/auth/sign-up',
            '/api/auth/change-password',
            '/api/auth/force-change-password',
        ];
        if (publicPaths.some(path => req.path.startsWith(path))) {
            return next();
        }
        const user = req.user;
        if (!user) {
            return next();
        }
        const [users] = await this.pool.query('SELECT mustChangePassword FROM user WHERE id = ?', [user.id]);
        if (users.length > 0 && users[0].mustChangePassword) {
            throw new common_1.ForbiddenException({
                message: 'Password change required',
                mustChangePassword: true,
                changePasswordUrl: '/api/auth/force-change-password',
            });
        }
        next();
    }
};
exports.PasswordChangeRequiredMiddleware = PasswordChangeRequiredMiddleware;
exports.PasswordChangeRequiredMiddleware = PasswordChangeRequiredMiddleware = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PasswordChangeRequiredMiddleware);
//# sourceMappingURL=password-change-required.middleware.js.map