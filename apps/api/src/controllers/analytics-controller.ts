import type { Request, Response } from 'express';
import type { AnalyticsService } from '../services/analytics-service.js';

export function createAnalyticsController(service: AnalyticsService) {
  return {
    async list(_req: Request, res: Response) {
      const query = (res.locals.query ?? {}) as { provider?: string; from?: string; to?: string };
      res.json(await service.list(query));
    },
  };
}
