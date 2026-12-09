import {
  PosterDto,
  PosterRepositoryPort,
  SavePosterData,
} from '../ports/repositories/poster-repository.port';
import { PosterTypeVO } from '../../domain/value-objects/poster-type.vo';

export class CreatePosterUseCase {
  constructor(private readonly posterRepository: PosterRepositoryPort) {}

  async execute(dto: PosterDto) {
    const typeVo = new PosterTypeVO(dto.type);
    const payload: SavePosterData = {
      title: dto.title,
      description: dto.description ?? null,
      imageUrl: dto.imageUrl || dto.imageurl || dto.image_url || null,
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

    const created = await this.posterRepository.create(payload);
    return created.toResponse();
  }
}
