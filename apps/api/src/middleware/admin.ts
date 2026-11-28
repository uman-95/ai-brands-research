import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '@ai-brands/shared';

export function requireAdmin(token: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const header = req.header('x-admin-token');
    const queryToken = typeof req.query.token === 'string' ? req.query.token : undefined;
    if (header !== token && queryToken !== token) {
      next(new UnauthorizedError('Admin token required'));
      return;
    }
    next();
  };
}
