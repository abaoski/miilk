import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { createPool, Pool } from 'mysql2/promise';

@Injectable()
export class PasswordChangeRequiredMiddleware implements NestMiddleware {
  private pool: Pool;

  constructor() {
    this.pool = createPool({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
    });
  }

  async use(req: Request, res: Response, next: NextFunction) {
    // Skip for public routes and password change endpoint
    const publicPaths = [
      '/api/auth/sign-in',
      '/api/auth/sign-up',
      '/api/auth/change-password',
      '/api/auth/force-change-password',
    ];

    if (publicPaths.some(path => req.path.startsWith(path))) {
      return next();
    }

    // Get user from request (set by Better-Auth)
    const user = (req as any).user;

    if (!user) {
      return next(); // Not authenticated, let auth guard handle it
    }

    // Check if user must change password
    const [users]: any = await this.pool.query(
      'SELECT mustChangePassword FROM user WHERE id = ?',
      [user.id],
    );

    if (users.length > 0 && users[0].mustChangePassword) {
      throw new ForbiddenException({
        message: 'Password change required',
        mustChangePassword: true,
        changePasswordUrl: '/api/auth/force-change-password',
      });
    }

    next();
  }
}
