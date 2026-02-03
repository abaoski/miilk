"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nestjs_better_auth_1 = require("@thallesp/nestjs-better-auth");
const auth_1 = require("./lib/auth");
const admin_module_1 = require("./admin/admin.module");
const email_module_1 = require("./email/email.module");
const users_module_1 = require("./users/users.module");
const password_controller_1 = require("./auth/password.controller");
const password_change_required_middleware_1 = require("./auth/middleware/password-change-required.middleware");
const express_1 = require("express");
let AppModule = class AppModule {
    configure(consumer) {
        consumer
            .apply((0, express_1.json)())
            .exclude({ path: 'api/auth/(.*)', method: common_1.RequestMethod.ALL })
            .forRoutes('*');
        consumer
            .apply(password_change_required_middleware_1.PasswordChangeRequiredMiddleware)
            .forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            nestjs_better_auth_1.AuthModule.forRoot({ auth: auth_1.auth }),
            admin_module_1.AdminModule,
            email_module_1.EmailModule,
            users_module_1.UsersModule,
        ],
        controllers: [password_controller_1.PasswordController],
        providers: [],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map