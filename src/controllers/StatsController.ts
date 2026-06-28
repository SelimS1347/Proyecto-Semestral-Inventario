import type { Request, Response } from 'express';
import { DashboardService } from '../services/DashboardService';
import { asyncHandler } from '../middleware/asyncHandler';

const dashboardService = new DashboardService();

export class StatsController {
    getDashboard = asyncHandler(async (_req: Request, res: Response) => {
        const stats = await dashboardService.getStats();
        res.json(stats);
    });
}
