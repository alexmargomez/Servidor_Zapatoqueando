import { Router } from 'express';
import { PrismaPlaceRepository } from '../../../places/infrastructure/repositories/prisma-place.repository';
import { PrismaRouteRepository } from '../../../routes/infrastructure/repositories/prisma-route.repository';
import { PrismaPosterRepository } from '../../../posters/infrastructure/repositories/prisma-poster.repository';
import { GetDashboardSummaryUseCase } from '../../application/use-cases/get-dashboard-summary.use-case';
import { DashboardController } from '../controllers/dashboard.controller';
import { verifyToken } from '../../../../shared/infrastructure/http/middlewares/auth.middleware';

const placeRepository = new PrismaPlaceRepository();
const routeRepository = new PrismaRouteRepository();
const posterRepository = new PrismaPosterRepository();

const getDashboardSummaryUseCase = new GetDashboardSummaryUseCase(
  placeRepository,
  routeRepository,
  posterRepository
);

const dashboardController = new DashboardController(getDashboardSummaryUseCase);

export const dashboardRouter = Router();

dashboardRouter.get('/summary', verifyToken, dashboardController.getSummary);
