import type { Request, Response } from 'express';
import type { RunsService } from '../services/runs-service.js';

export function createRunsController(service: RunsService) {
  return {
    async list(_req: Request, res: Response) {
      res.json(await service.list());
    },
    async get(_req: Request, res: Response) {
      const params = res.locals.params as { id: number };
      res.json(await service.get(params.id));
    },
    async start(_req: Request, res: Response) {
      res.status(201).json(await service.start());
    },
  };
}
