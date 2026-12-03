import { Request, Response } from 'express';
import { GetDashboardSummaryUseCase } from '../../application/use-cases/get-dashboard-summary.use-case';

export class DashboardController {
  constructor(private readonly getDashboardSummaryUseCase: GetDashboardSummaryUseCase) {}

  getSummary = async (_req: Request, res: Response): Promise<void> => {
    try {
      const data = await this.getDashboardSummaryUseCase.execute();
      res.json({ message: 'success', data });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'Error al generar resumen ejecutivo' });
    }
  };
}
