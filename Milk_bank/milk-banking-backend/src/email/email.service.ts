import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { UserRole } from '../common/enums/user-role.enum';

interface StaffWelcomeEmailData {
  email: string;
  firstName: string;
  lastName: string;
  temporaryPassword: string;
  role: UserRole;
}

interface PasswordResetEmailData {
  email: string;
  firstName: string;
  lastName: string;
  temporaryPassword: string;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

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
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  private getRecipient(intendedRecipient: string): string {
    // If SMTP_USER is set (likely Ethereal), trap all emails to this address
    // This ensures "all emails will be send into this" as requested
    if (process.env.SMTP_USER && process.env.SMTP_USER.includes('ethereal.email')) {
      console.log(`[EmailService] Trapping email for ${intendedRecipient} to ${process.env.SMTP_USER}`);
      return process.env.SMTP_USER;
    }
    return intendedRecipient;
  }

  async sendStaffWelcomeEmail(data: StaffWelcomeEmailData): Promise<void> {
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
      // Preview only available when sending through an Ethereal account
      if (process.env.SMTP_USER?.includes('ethereal.email')) {
         console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
      }
    } catch (error) {
      console.error('Error sending email:', error);
      // Don't throw to prevent blocking the request, just log error
    }
  }

  async sendPasswordResetEmail(data: PasswordResetEmailData): Promise<void> {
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
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }
}
