import {
  PosterDto,
  PosterRepositoryPort,
  SavePosterData,
} from '../ports/repositories/poster-repository.port';
import { PosterTypeVO } from '../../domain/value-objects/poster-type.vo';
import { PosterNotFoundException } from '../../domain/exceptions/poster-not-found.exception';

export class UpdatePosterUseCase {
  constructor(private readonly posterRepository: PosterRepositoryPort) {}

  async execute(id: number, dto: PosterDto) {
    const typeVo = new PosterTypeVO(dto.type);
    const resolvedImage = dto.imageUrl ?? dto.imageurl ?? dto.image_url;
    const payload: SavePosterData = {
      title: dto.title,
      description: dto.description ?? null,
      imageUrl: resolvedImage !== undefined ? resolvedImage : undefined,
      type: typeVo.value,
    };

    const rawEventDate = dto.event_date ?? dto.eventDate;
    if (rawEventDate !== undefined) {
      payload.eventDate = rawEventDate ? String(rawEventDate).trim() : null;
    }

    const rawLinkedPlace = dto.linked_place_id ?? dto.linkedPlaceId;
    if (rawLinkedPlace !== undefined) {
      const parsedId = rawLinkedPlace !== null && rawLinkedPlace !== '' ? Number(rawLinkedPlace) : null;
      payload.linkedPlaceId = parsedId && Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;
    }

    const updated = await this.posterRepository.update(id, payload);
    if (!updated) {
      throw new PosterNotFoundException('Poster not found');
    }
    return updated.toResponse();
  }
}

