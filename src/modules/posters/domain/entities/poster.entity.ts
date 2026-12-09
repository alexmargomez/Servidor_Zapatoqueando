export interface PosterProps {
  id: number;
  title: string;
  description: string | null;
  imageUrl: string | null;
  type: string;
  orderIndex: number | null;
  eventDate?: string | null;
  linkedPlaceId?: number | null;
  likesCount?: number | null;
  viewsCount?: number | null;
}

export class PosterEntity {
  public readonly id: number;
  public readonly title: string;
  public readonly description: string | null;
  public readonly imageUrl: string | null;
  public readonly type: string;
  public readonly orderIndex: number | null;
  public readonly eventDate: string | null;
  public readonly linkedPlaceId: number | null;
  public readonly likesCount: number;
  public readonly viewsCount: number;

  constructor(props: PosterProps) {
    this.id = props.id;
    this.title = props.title;
    this.description = props.description;
    this.imageUrl = props.imageUrl;
    this.type = props.type || 'event';
    this.orderIndex = props.orderIndex ?? 0;
    this.eventDate = props.eventDate ?? null;
    this.linkedPlaceId =
      props.linkedPlaceId !== undefined && props.linkedPlaceId !== null
        ? Number(props.linkedPlaceId)
        : null;
    this.likesCount = Number(props.likesCount ?? 0);
    this.viewsCount = Number(props.viewsCount ?? 0);
  }

  getMediaType(): 'video' | 'image' {
    const cleanUrl = (this.imageUrl || '').split('?')[0].trim().toLowerCase();
    if (cleanUrl.endsWith('.mp4') || cleanUrl.endsWith('.webm') || cleanUrl.endsWith('.mov')) {
      return 'video';
    }
    return 'image';
  }

  toResponse() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      imageurl: this.imageUrl,
      image_url: this.imageUrl,
      media_type: this.getMediaType(),
      type: this.type,
      order_index: this.orderIndex,
      event_date: this.eventDate,
      linked_place_id: this.linkedPlaceId,
      likes_count: this.likesCount,
      views_count: this.viewsCount,
    };
  }
}
