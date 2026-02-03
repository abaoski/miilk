import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditRepo: Repository<AuditLog>,
  ) {}

  async log(
    userId: string,
    action: string,
    req: any,
    metadata?: Record<string, any>,
  ) {
    try {
      const auditEntry = this.auditRepo.create({
        userId,
        action,
        ipAddress: req.ip || req.headers['x-forwarded-for'] || 'unknown',
        userAgent: req.headers['user-agent'] || 'unknown',
        metadata,
      });
      await this.auditRepo.save(auditEntry);
    } catch (error) {
      // Silent fail to prevent audit logging from breaking the app
      console.error('Audit log failed:', error);
    }
  }

  async findByUser(userId: string, limit = 100) {
    return this.auditRepo.find({
      where: { userId },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  async findByAction(action: string, limit = 100) {
    return this.auditRepo.find({
      where: { action },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  async findAll(limit = 100) {
    return this.auditRepo.find({
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }
}
