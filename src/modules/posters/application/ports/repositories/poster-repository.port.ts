import { PosterEntity } from '../../../domain/entities/poster.entity';

export type PosterMetricType = 'view' | 'like';

export interface PosterDto {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  imageurl?: string | null;
  image_url?: string | null;
  type?: string | null;
  event_date?: string | null;
  eventDate?: string | null;
  linked_place_id?: number | string | null;
  linkedPlaceId?: number | string | null;
}

export interface SavePosterData {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  type?: string;
  eventDate?: string | null;
  linkedPlaceId?: number | null;
}

export interface PosterRepositoryPort {
  findAll(limit?: number): Promise<PosterEntity[]>;
  create(data: SavePosterData): Promise<PosterEntity>;
  update(id: number, data: SavePosterData): Promise<PosterEntity | null>;
  delete(id: number): Promise<PosterEntity | null>;
  trackMetric?(id: number, metric: PosterMetricType): Promise<PosterEntity | null>;
}

