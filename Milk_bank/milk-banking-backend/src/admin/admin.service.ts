import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { createPool, Pool } from 'mysql2/promise';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { PasswordGenerator } from '../common/utils/password-generator.util';
import { EmailService } from '../email/email.service';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateStaffDto } from './dto/create-staff.dto';

@Injectable()
export class AdminService {
  private pool: Pool;

  constructor(private emailService: EmailService) {
    this.pool = createPool({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      waitForConnections: true,
      connectionLimit: 10,
    });
  }

  /**
   * Admin creates a staff account with temporary password
   */
  async createStaffAccount(
    createStaffDto: CreateStaffDto,
    createdByUserId: string,
  ): Promise<any> {
    const { email, firstName, lastName, middleInitial, phone, role, code } = createStaffDto;

    // Validate role (cannot create another admin via this method)
    if (role === UserRole.ADMIN) {
      throw new BadRequestException(
        'Admin accounts cannot be created through this endpoint',
      );
    }

    // Check if user already exists
    const [existing]: any = await this.pool.query(
      'SELECT id FROM user WHERE email = ?',
      [email],
    );

    if (existing.length > 0) {
      throw new ConflictException('Email address already exists');
    }

    // Check if code already exists (if provided)
    if (code) {
      const [existingCode]: any = await this.pool.query(
        'SELECT id FROM user WHERE code = ?',
        [code]
      );
      if (existingCode.length > 0) {
        throw new ConflictException(`Staff code '${code}' already exists`);
      }
    }

    // Generate temporary password
    const temporaryPassword = PasswordGenerator.generateMemorable();
    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    const userId = uuidv4();
    const accountId = uuidv4();
    const name = `${firstName} ${middleInitial ? middleInitial + ' ' : ''}${lastName}`;
    
    // Use provided code or generate one
    const userCode = code || await this.generateNextStaffCode();

    // Default photo if not provided
    const userPhoto = createStaffDto.photo || 'default.png';

    // Default level if not provided (default to 2=User)
    const userLevel = createStaffDto.level || 2;

    try {
      // Insert user
      await this.pool.query(
        `INSERT INTO user 
        (id, email, emailVerified, name, role, firstName, middleInitial, lastName, phone, photo, level, isActive, 
         mustChangePassword, createdBy, lastPasswordChangeRequired, code, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          userId,
          email,
          false, // Email not verified yet
          name,
          role,
          firstName,
          middleInitial || null,
          lastName,
          phone || null,
          userPhoto,
          userLevel,
          true, // Active by default
          true, // MUST change password on first login
          createdByUserId,
          null, // lastPasswordChangeRequired
          userCode
        ],
      );

      // Insert account for email/password authentication
      await this.pool.query(
        `INSERT INTO account 
        (id, accountId, providerId, userId, password, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
        [accountId, email, 'credential', userId, hashedPassword],
      );

      // Send welcome email with temporary password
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
        temporaryPassword, // Always return for testing/demo
      };
    } catch (error) {
      console.error('Error creating staff account:', error);
      throw new BadRequestException('Failed to create staff account');
    }
  }

  /**
   * Generate next staff code (ST01, ST02, etc.)
   */
  async generateNextStaffCode(): Promise<string> {
    try {
      const [rows]: any = await this.pool.query(
        "SELECT code FROM user WHERE code LIKE 'ST%' ORDER BY LENGTH(code) DESC, code DESC LIMIT 1"
      );
  
      if (rows.length === 0) {
        return 'ST01';
      }
  
      const lastCode = rows[0].code;
      // Extract number part
      const numberPart = parseInt(lastCode.replace(/\D/g, ''));
      
      if (isNaN(numberPart)) {
        return 'ST01';
      }
  
      const nextNumber = numberPart + 1;
      return `ST${nextNumber.toString().padStart(2, '0')}`;
    } catch (error) {
      console.error('Error generating staff code:', error);
      return 'ST01'; // Fallback
    }
  }

  /**
   * Get all staff members (filtered by requester level)
   */
  async getAllStaff(requesterId: string): Promise<any[]> {
    // 1. Get requester's level
    const [requesters]: any = await this.pool.query(
      'SELECT level FROM user WHERE id = ?',
      [requesterId]
    );

    if (requesters.length === 0) {
      // Should not happen for authenticated user
      throw new BadRequestException('Requester not found');
    }

    const requesterLevel = requesters[0].level || 1; // Default to Guest/lowest if null

    // 2. Build query based on level
    let sql = `
      SELECT 
        id, code, email, name, role, firstName, middleInitial, lastName, phone, 
        isActive, emailVerified, mustChangePassword, level,
        passwordChangedAt, createdAt, updatedAt
      FROM user
      WHERE role != 'DonorSelfService' AND isActive = 1
    `;

    // If level < 3 (User/Guest), hide Level 3 (Admin) users
    // Assuming Level 3 is Admin, Level 2 is User, Level 1 is Guest
    if (requesterLevel < 3) {
      sql += ` AND level < 3`;
    }

    sql += ` ORDER BY createdAt DESC`;

    const [users]: any = await this.pool.query(sql);

    return users;
  }

  /**
   * Deactivate a staff member (Soft Delete)
   */
  async deactivateStaff(userId: string): Promise<any> {
    console.log(`[AdminService] Attempting to deactivate user: ${userId}`);
    
    // Audit Log before Deactivation
    await this.logAudit(userId, 'DEACTIVATE', `User ${userId} deactivated (soft delete)`);

    try {
      const [result]: any = await this.pool.query(
        'UPDATE user SET isActive = ?, updatedAt = NOW() WHERE id = ?',
        [false, userId],
      );
      console.log(`[AdminService] Deactivate UPDATE result:`, result);

      // Invalidate all sessions
      try {
        await this.pool.query(
          'DELETE FROM session WHERE userId = ?',
          [userId],
        );
        console.log(`[AdminService] Sessions invalidated for user: ${userId}`);
      } catch (sessionError) {
        console.warn(`[AdminService] Failed to invalidate sessions (non-fatal):`, sessionError);
      }

      return { message: 'Staff member deactivated successfully (Archived)' };
    } catch (error) {
      console.error(`[AdminService] Error deactivating user ${userId}:`, error);
      throw new BadRequestException('Failed to deactivate user');
    }
  }

  /**
   * Helper to log audit events (simple console log for now, can be DB table later)
   */
  private async logAudit(userId: string, action: string, details: string) {
      console.log(`[AUDIT] [${new Date().toISOString()}] User: ${userId} | Action: ${action} | Details: ${details}`);
      // Future: Insert into audit_log table
  }

  /**
   * Reactivate a staff member
   */
  async reactivateStaff(userId: string): Promise<any> {
    await this.logAudit(userId, 'REACTIVATE', `User ${userId} reactivated`);

    await this.pool.query(
      'UPDATE user SET isActive = ?, updatedAt = NOW() WHERE id = ?',
      [true, userId],
    );

    return { message: 'Staff member reactivated successfully' };
  }

  /**
   * Reset staff password (generates new temporary password)
   */
  async resetStaffPassword(userId: string): Promise<any> {
    // Generate new temporary password
    const temporaryPassword = PasswordGenerator.generateMemorable();
    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    // Get user details
    const [users]: any = await this.pool.query(
      'SELECT email, firstName, lastName, role FROM user WHERE id = ?',
      [userId],
    );

    if (users.length === 0) {
      throw new BadRequestException('User not found');
    }

    const user = users[0];

    // Update password in account table
    await this.pool.query(
      'UPDATE account SET password = ?, updatedAt = NOW() WHERE userId = ? AND providerId = ?',
      [hashedPassword, userId, 'credential'],
    );

    // Set mustChangePassword flag
    await this.pool.query(
      'UPDATE user SET mustChangePassword = ?, lastPasswordChangeRequired = NOW(), updatedAt = NOW() WHERE id = ?',
      [true, userId],
    );

    // Invalidate all existing sessions
    await this.pool.query('DELETE FROM session WHERE userId = ?', [userId]);

    // Send password reset email
    await this.emailService.sendPasswordResetEmail({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      temporaryPassword,
    });

    return {
      message: 'Password reset successfully. New temporary password sent to email.',
      temporaryPassword, // Always return for testing/demo
    };
  }

  /**
   * Create initial admin (only used by auth controller if needed)
   */
  async createInitialAdmin(email: string, password: string): Promise<any> {
    // Check if admin exists
    const [existing]: any = await this.pool.query(
      'SELECT id FROM user WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      throw new ConflictException('Admin already exists');
    }

    const userId = uuidv4();
    const accountId = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 12);

    try {
      // Insert user
      await this.pool.query(
        `INSERT INTO user (id, email, emailVerified, name, role, firstName, lastName, isActive, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          userId,
          email,
          true,
          'System Administrator',
          'Admin',
          'System',
          'Administrator',
          true,
        ]
      );

      // Insert account
      await this.pool.query(
        `INSERT INTO account (id, accountId, providerId, userId, password, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
        [accountId, email, 'credential', userId, hashedPassword]
      );

      return { message: 'Initial admin created successfully' };
    } catch (error) {
      console.error('Error creating initial admin:', error);
      throw new BadRequestException('Failed to create initial admin');
    }
  }

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<any> {
    const [userStats]: any = await this.pool.query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN role = 'Staff' THEN 1 ELSE 0 END) as staffCount,
        SUM(CASE WHEN role = 'User' THEN 1 ELSE 0 END) as userCount,
        SUM(CASE WHEN role = 'Admin' THEN 1 ELSE 0 END) as adminCount,
        SUM(CASE WHEN isActive = 1 THEN 1 ELSE 0 END) as activeCount
      FROM user`
    );

    const [recentUsers]: any = await this.pool.query(
      `SELECT id, name, email, role, createdAt 
       FROM user 
       ORDER BY createdAt DESC 
       LIMIT 5`
    );

    return {
      counts: userStats[0],
      recentUsers
    };
  }

  /**
   * Get all user roles (setup)
   */
  async getUserRoles(): Promise<any[]> {
    try {
      const [roles]: any = await this.pool.query('SELECT * FROM user_roles');
      return roles;
    } catch (error) {
      console.error('Error fetching user roles:', error);
      // Fallback: if table doesn't exist, return empty or default
      return []; 
    }
  }

  /**
   * Get all user forms (setup)
   */
  async getUserForms(): Promise<any[]> {
    try {
      const [forms]: any = await this.pool.query('SELECT * FROM user_forms');
      return forms;
    } catch (error) {
      console.error('Error fetching user forms:', error);
      return [];
    }
  }
}
