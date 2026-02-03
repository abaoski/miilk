import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
export declare class PasswordChangeRequiredMiddleware implements NestMiddleware {
    private pool;
    constructor();
    use(req: Request, res: Response, next: NextFunction): Promise<void>;
}
