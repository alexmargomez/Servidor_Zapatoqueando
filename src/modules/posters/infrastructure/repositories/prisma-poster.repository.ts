import { prisma } from '../../../../shared/infrastructure/database/prisma.service';
import {
  PosterMetricType,
  PosterRepositoryPort,
  SavePosterData,
} from '../../application/ports/repositories/poster-repository.port';
import { PosterEntity } from '../../domain/entities/poster.entity';

interface PosterRow {
  id: number;
  title: string;
  description: string | null;
  imageurl: string | null;
  image_url: string | null;
  type: string | null;
  order_index: number | null;
  event_date?: string | null;
  linked_place_id?: number | null;
  likes_count?: number | null;
  views_count?: number | null;
}

export class PrismaPosterRepository implements PosterRepositoryPort {
  private mapRowToEntity(row: PosterRow): PosterEntity {
    return new PosterEntity({
      id: row.id,
      title: row.title,
      description: row.description,
      imageUrl: row.imageurl || row.image_url,
      type: row.type || 'event',
      orderIndex: row.order_index,
      eventDate: row.event_date ?? null,
      linkedPlaceId: row.linked_place_id ?? null,
      likesCount: row.likes_count ?? 0,
      viewsCount: row.views_count ?? 0,
    });
  }

  async findAll(limit = 200): Promise<PosterEntity[]> {
    const safeTake = Math.min(Math.max(1, limit), 500);
    const rows = (await prisma.poster.findMany({
      orderBy: { id: 'desc' },
      take: safeTake,
    })) as unknown as PosterRow[];
    return rows.map((r) => this.mapRowToEntity(r));
  }

  async create(data: SavePosterData): Promise<PosterEntity> {
    const payload = {
      title: data.title,
      description: data.description ?? null,
      imageurl: data.imageUrl ?? null,
      image_url: data.imageUrl ?? null,
      type: data.type || 'event',
      event_date: data.eventDate ?? null,
      linked_place_id: data.linkedPlaceId ?? null,
    };

    try {
      const delegate = prisma.poster as unknown as {
        create: (args: { data: typeof payload }) => Promise<PosterRow>;
      };
      const row = await delegate.create({ data: payload });
      return this.mapRowToEntity(row);
    } catch {
      const rows = await prisma.$queryRawUnsafe<PosterRow[]>(
        `INSERT INTO posters (title, description, imageurl, image_url, type, event_date, linked_place_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        payload.title,
        payload.description,
        payload.imageurl,
        payload.image_url,
        payload.type,
        payload.event_date,
        payload.linked_place_id
      );
      return this.mapRowToEntity(rows[0]);
    }
  }

  async update(id: number, data: SavePosterData): Promise<PosterEntity | null> {
    const existing = (await prisma.poster.findUnique({ where: { id } })) as unknown as PosterRow | null;
    if (!existing) return null;

    const nextImage =
      data.imageUrl !== undefined ? data.imageUrl : existing.imageurl || existing.image_url;
    const nextEventDate =
      data.eventDate !== undefined ? data.eventDate : (existing.event_date ?? null);
    const nextLinkedPlaceId =
      data.linkedPlaceId !== undefined ? data.linkedPlaceId : (existing.linked_place_id ?? null);

    const payload = {
      title: data.title,
      description: data.description ?? null,
      imageurl: nextImage,
      image_url: nextImage,
      type: data.type || 'event',
      event_date: nextEventDate,
      linked_place_id: nextLinkedPlaceId,
    };

    try {
      const delegate = prisma.poster as unknown as {
        update: (args: { where: { id: number }; data: typeof payload }) => Promise<PosterRow>;
      };
      const row = await delegate.update({
        where: { id },
        data: payload,
      });
      return this.mapRowToEntity(row);
    } catch {
      const rows = await prisma.$queryRawUnsafe<PosterRow[]>(
        `UPDATE posters SET
          title = $1, description = $2, imageurl = $3, image_url = $4,
          type = $5, event_date = $6, linked_place_id = $7
         WHERE id = $8 RETURNING *`,
        payload.title,
        payload.description,
        payload.imageurl,
        payload.image_url,
        payload.type,
        payload.event_date,
        payload.linked_place_id,
        id
      );
      return rows[0] ? this.mapRowToEntity(rows[0]) : null;
    }
  }

  async delete(id: number): Promise<PosterEntity | null> {
    const existing = (await prisma.poster.findUnique({ where: { id } })) as unknown as PosterRow | null;
    if (!existing) return null;

    const row = (await prisma.poster.delete({ where: { id } })) as unknown as PosterRow;
    return this.mapRowToEntity(row);
  }

  async trackMetric(id: number, metric: PosterMetricType): Promise<PosterEntity | null> {
    const existing = (await prisma.poster.findUnique({ where: { id } })) as unknown as PosterRow | null;
    if (!existing) return null;

    const updateField =
      metric === 'like'
        ? { likes_count: { increment: 1 } }
        : { views_count: { increment: 1 } };

    try {
      const delegate = prisma.poster as unknown as {
        update: (args: { where: { id: number }; data: unknown }) => Promise<PosterRow>;
      };
      const row = await delegate.update({
        where: { id },
        data: updateField,
      });
      return this.mapRowToEntity(row);
    } catch {
      const col = metric === 'like' ? 'likes_count' : 'views_count';
      const rows = await prisma.$queryRawUnsafe<PosterRow[]>(
        `UPDATE posters SET ${col} = COALESCE(${col}, 0) + 1 WHERE id = $1 RETURNING *`,
        id
      );
      return rows[0] ? this.mapRowToEntity(rows[0]) : null;
    }
  }
}
