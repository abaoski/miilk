import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class VerificationService {
  private readonly logger = new Logger(VerificationService.name);

  constructor() {}

  async sendEmail(email: string, code: string): Promise<void> {
    this.logger.warn('--- VERIFICATION CODE ---');
    this.logger.warn(`To (email): ${email}`);
    this.logger.warn(`Code: ${code}`);
  }
}
