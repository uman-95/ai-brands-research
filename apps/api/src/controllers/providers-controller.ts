import type { Request, Response } from 'express';
import type { ProvidersService } from '../services/providers-service.js';

export function createProvidersController(service: ProvidersService) {
  return {
    async list(_req: Request, res: Response) {
      res.json(await service.list());
    },
    async patch(_req: Request, res: Response) {
      const params = res.locals.params as { slug: string };
      const body = res.locals.body as { enabled: boolean };
      res.json(await service.setEnabled(params.slug, body.enabled));
    },
    async usage(_req: Request, res: Response) {
      const query = (res.locals.query ?? {}) as { provider?: string };
      res.json(await service.usage(query.provider));
    },
  };
}
