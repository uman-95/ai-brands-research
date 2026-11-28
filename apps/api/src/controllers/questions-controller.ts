import type { Request, Response } from 'express';
import type { QuestionsService } from '../services/questions-service.js';

export function createQuestionsController(service: QuestionsService) {
  return {
    async list(_req: Request, res: Response) {
      res.json(await service.list());
    },
    async create(_req: Request, res: Response) {
      const body = res.locals.body as { text: string };
      res.status(201).json(await service.create(body.text));
    },
    async update(_req: Request, res: Response) {
      const params = res.locals.params as { id: number };
      const body = res.locals.body as { text: string };
      res.json(await service.update(params.id, body.text));
    },
    async remove(_req: Request, res: Response) {
      const params = res.locals.params as { id: number };
      await service.remove(params.id);
      res.status(204).send();
    },
    async seed(_req: Request, res: Response) {
      res.json(await service.seed());
    },
  };
}
