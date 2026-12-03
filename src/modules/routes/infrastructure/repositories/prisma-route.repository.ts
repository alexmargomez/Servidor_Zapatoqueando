import { Prisma } from '@prisma/client';
import { prisma } from '../../../../shared/infrastructure/database/prisma.service';
import {
  RouteMetricType,
  RouteRepositoryPort,
  SaveRouteData,
} from '../../application/ports/repositories/route-repository.port';
import { RouteEntity } from '../../domain/entities/route.entity';

interface RouteRow {
  id: number;
  name: string;
  description: string | null;
  duration: string | null;
  difficulty: string | null;
  color: string | null;
  coordinates: Prisma.JsonValue;
  views_count?: number | null;
  starts_count?: number | null;
}

export class PrismaRouteRepository implements RouteRepositoryPort {
  private mapRowToEntity(row: RouteRow): RouteEntity {
    return new RouteEntity({
      id: row.id,
      name: row.name,
      description: row.description,
      duration: row.duration,
      difficulty: row.difficulty,
      color: row.color || '#eab308',
      coordinates: row.coordinates,
      viewsCount: row.views_count ?? 0,
      startsCount: row.starts_count ?? 0,
    });
  }

  async findAll(limit = 200): Promise<RouteEntity[]> {
    const safeTake = Math.min(Math.max(1, limit), 500);
    const rows = (await prisma.route.findMany({
      orderBy: { id: 'desc' },
      take: safeTake,
    })) as unknown as RouteRow[];
    return rows.map((r) => this.mapRowToEntity(r));
  }

  async create(data: SaveRouteData): Promise<RouteEntity> {
    const row = (await prisma.route.create({
      data: {
        name: data.name,
        description: data.description ?? null,
        duration: data.duration ?? null,
        difficulty: data.difficulty ?? null,
        color: data.color || '#eab308',
        coordinates: (data.geojson ?? { type: 'LineString', coordinates: [] }) as Prisma.InputJsonValue,
      },
    })) as unknown as RouteRow;
    return this.mapRowToEntity(row);
  }

  async update(id: number, data: SaveRouteData): Promise<RouteEntity | null> {
    const existing = (await prisma.route.findUnique({ where: { id } })) as unknown as RouteRow | null;
    if (!existing) return null;

    const row = (await prisma.route.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description ?? null,
        duration: data.duration ?? null,
        difficulty: data.difficulty ?? null,
        color: data.color || '#eab308',
        coordinates: (data.geojson ?? existing.coordinates) as Prisma.InputJsonValue,
      },
    })) as unknown as RouteRow;
    return this.mapRowToEntity(row);
  }

  async delete(id: number): Promise<RouteEntity | null> {
    const existing = (await prisma.route.findUnique({ where: { id } })) as unknown as RouteRow | null;
    if (!existing) return null;

    const row = (await prisma.route.delete({ where: { id } })) as unknown as RouteRow;
    return this.mapRowToEntity(row);
  }

  async trackMetric(id: number, metric: RouteMetricType): Promise<RouteEntity | null> {
    const existing = (await prisma.route.findUnique({ where: { id } })) as unknown as RouteRow | null;
    if (!existing) return null;

    const updateField =
      metric === 'start'
        ? { starts_count: { increment: 1 } }
        : { views_count: { increment: 1 } };

    try {
      const routeDelegate = prisma.route as unknown as {
        update: (args: { where: { id: number }; data: unknown }) => Promise<RouteRow>;
      };
      const row = await routeDelegate.update({
        where: { id },
        data: updateField,
      });
      return this.mapRowToEntity(row);
    } catch {
      const col = metric === 'start' ? 'starts_count' : 'views_count';
      const rows = await prisma.$queryRawUnsafe<RouteRow[]>(
        `UPDATE routes SET ${col} = COALESCE(${col}, 0) + 1 WHERE id = $1 RETURNING *`,
        id
      );
      return rows[0] ? this.mapRowToEntity(rows[0]) : null;
    }
  }
}
