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
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = class EmailService {
    transporter;
    constructor() {
        console.log('[EmailService] Initializing with SMTP config:', {
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || '587',
            user: process.env.SMTP_USER ? '(set)' : '(missing)',
            pass: process.env.SMTP_PASS ? '(set)' : '(missing)',
        });
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }
    getRecipient(intendedRecipient) {
        if (process.env.SMTP_USER && process.env.SMTP_USER.includes('ethereal.email')) {
            console.log(`[EmailService] Trapping email for ${intendedRecipient} to ${process.env.SMTP_USER}`);
            return process.env.SMTP_USER;
        }
        return intendedRecipient;
    }
    async sendStaffWelcomeEmail(data) {
        const { email, firstName, lastName, temporaryPassword, role } = data;
        const recipient = this.getRecipient(email);
        console.log(`[EmailService] Sending welcome email to: ${recipient} (Original: ${email})`);
        console.log('================================================================');
        console.log(`[EmailService] 🔐 CREDENTIALS: ${email} | Password: ${temporaryPassword}`);
        console.log('================================================================');
        const mailOptions = {
            from: `"Milk Banking System" <${process.env.SMTP_USER}>`,
            to: recipient,
            subject: 'Welcome to Milk Banking System - Account Credentials',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to Milk Banking System</h2>
          <p>Dear ${firstName} ${lastName},</p>
          <p>Your staff account has been created successfully. Below are your login credentials:</p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Temporary Password:</strong> ${temporaryPassword}</p>
            <p><strong>Role:</strong> ${role}</p>
          </div>
          <p>Please log in and change your password immediately.</p>
          <p>If you did not request this account, please contact the administrator.</p>
        </div>
      `,
        };
        try {
            const info = await this.transporter.sendMail(mailOptions);
            console.log('Message sent: %s', info.messageId);
            if (process.env.SMTP_USER?.includes('ethereal.email')) {
                console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
            }
        }
        catch (error) {
            console.error('Error sending email:', error);
        }
    }
    async sendPasswordResetEmail(data) {
        const { email, firstName, lastName, temporaryPassword } = data;
        const recipient = this.getRecipient(email);
        console.log('================================================================');
        console.log(`[EmailService] 🔐 RESET CREDENTIALS: ${email} | Password: ${temporaryPassword}`);
        console.log('================================================================');
        const mailOptions = {
            from: `"Milk Banking System" <${process.env.SMTP_USER}>`,
            to: recipient,
            subject: 'Password Reset Request',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset</h2>
          <p>Dear ${firstName} ${lastName},</p>
          <p>Your password has been reset by the administrator. Below is your new temporary password:</p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Temporary Password:</strong> ${temporaryPassword}</p>
          </div>
          <p>Please log in and change your password immediately.</p>
        </div>
      `,
        };
        try {
            const info = await this.transporter.sendMail(mailOptions);
            console.log('Message sent: %s', info.messageId);
            if (process.env.SMTP_USER?.includes('ethereal.email')) {
                console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
            }
        }
        catch (error) {
            console.error('Error sending email:', error);
        }
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], EmailService);
//# sourceMappingURL=email.service.js.map