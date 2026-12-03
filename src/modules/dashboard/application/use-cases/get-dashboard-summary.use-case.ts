import { PlaceRepositoryPort } from '../../../places/application/ports/repositories/place-repository.port';
import { RouteRepositoryPort } from '../../../routes/application/ports/repositories/route-repository.port';
import { PosterRepositoryPort } from '../../../posters/application/ports/repositories/poster-repository.port';

export interface DashboardSummaryResponse {
  kpis: {
    totalPlaces: number;
    partnerPlaces: number;
    placesWithOffers: number;
    totalRoutes: number;
    totalRouteKm: number;
    totalPosters: number;
    totalEvents: number;
    totalPlaceViews: number;
    totalRouteViews: number;
    totalRouteStarts: number;
    totalWhatsappClicks: number;
    totalCheckins: number;
    conversionViewToWhatsappPct: number;
    conversionViewToCheckinPct: number;
  };
  funnel: Array<{
    stage: string;
    label: string;
    count: number;
    percentage: number;
    description: string;
  }>;
  categoryBreakdown: Array<{
    category: string;
    placesCount: number;
    partnersCount: number;
    viewsCount: number;
    whatsappClicks: number;
    checkinsCount: number;
  }>;
  topPlaces: Array<{
    id: number;
    place_id: string;
    name: string;
    category: string;
    image_url: string | null;
    is_partner: boolean;
    offer_title: string | null;
    views_count: number;
    whatsapp_clicks: number;
    checkins_count: number;
    conversion_pct: number;
    engagement_score: number;
  }>;
  topRoutes: Array<{
    id: number;
    name: string;
    difficulty: string;
    color: string;
    distance_km: number;
    distance_label: string;
    duration: string;
    views_count: number;
    starts_count: number;
    nearby_partners_count: number;
    engagement_score: number;
  }>;
  unclaimedOpportunities: Array<{
    id: number;
    place_id: string;
    name: string;
    category: string;
    formatted_address: string | null;
    views_count: number;
    checkins_count: number;
  }>;
}

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export class GetDashboardSummaryUseCase {
  constructor(
    private readonly placeRepository: PlaceRepositoryPort,
    private readonly routeRepository: RouteRepositoryPort,
    private readonly posterRepository: PosterRepositoryPort
  ) {}

  async execute(): Promise<DashboardSummaryResponse> {
    const [places, routes, posters] = await Promise.all([
      this.placeRepository.findAll(500),
      this.routeRepository.findAll(500),
      this.posterRepository.findAll(500),
    ]);

    const totalPlaces = places.length;
    const partnerPlaces = places.filter((p) => p.isPartner).length;
    const placesWithOffers = places.filter((p) => Boolean(p.offerTitle)).length;
    const totalRoutes = routes.length;
    const totalRouteKm = Number(
      routes.reduce((sum, r) => sum + r.calculateDistanceKm(), 0).toFixed(2)
    );
    const totalPosters = posters.length;
    const totalEvents = posters.filter((p) => p.type === 'event').length;

    const totalPlaceViews = places.reduce((sum, p) => sum + p.viewsCount, 0);
    const totalRouteViews = routes.reduce((sum, r) => sum + r.viewsCount, 0);
    const totalRouteStarts = routes.reduce((sum, r) => sum + r.startsCount, 0);
    const totalWhatsappClicks = places.reduce((sum, p) => sum + p.whatsappClicks, 0);
    const totalCheckins = places.reduce((sum, p) => sum + p.checkinsCount, 0);

    const conversionViewToWhatsappPct =
      totalPlaceViews > 0 ? Number(((totalWhatsappClicks / totalPlaceViews) * 100).toFixed(1)) : 0;
    const conversionViewToCheckinPct =
      totalPlaceViews > 0 ? Number(((totalCheckins / totalPlaceViews) * 100).toFixed(1)) : 0;

    const topDiscoveryTotal = totalPlaceViews + totalRouteViews;
    const baseDenominator = Math.max(1, topDiscoveryTotal);
    const highIntentActions = totalWhatsappClicks + totalRouteStarts;

    const funnel = [
      {
        stage: 'discovery',
        label: 'Exploración de Mapa y Senderos',
        count: topDiscoveryTotal,
        percentage: topDiscoveryTotal > 0 ? 100 : 0,
        description: 'Aperturas de fichas comerciales, atractivos y trazados ecológicos',
      },
      {
        stage: 'place_views',
        label: 'Fichas de Comercios y Lugares Vistas',
        count: totalPlaceViews,
        percentage: Number(((totalPlaceViews / baseDenominator) * 100).toFixed(1)),
        description: 'Interés directo sobre establecimientos y puntos turísticos',
      },
      {
        stage: 'intent',
        label: 'Intención Activa (WhatsApp + Inicios de Ruta)',
        count: highIntentActions,
        percentage: Number(((highIntentActions / baseDenominator) * 100).toFixed(1)),
        description: 'Turistas iniciando contacto comercial o caminata guiada',
      },
      {
        stage: 'checkins',
        label: 'Sellos en Pasaporte Turístico',
        count: totalCheckins,
        percentage: Number(((totalCheckins / baseDenominator) * 100).toFixed(1)),
        description: 'Visitas registradas en el Pasaporte Oficial Zapatoca',
      },
    ];

    const categoryMap = new Map<
      string,
      {
        category: string;
        placesCount: number;
        partnersCount: number;
        viewsCount: number;
        whatsappClicks: number;
        checkinsCount: number;
      }
    >();

    for (const p of places) {
      const cat = p.category || 'Lugares turísticos';
      const entry = categoryMap.get(cat) || {
        category: cat,
        placesCount: 0,
        partnersCount: 0,
        viewsCount: 0,
        whatsappClicks: 0,
        checkinsCount: 0,
      };
      entry.placesCount += 1;
      if (p.isPartner) entry.partnersCount += 1;
      entry.viewsCount += p.viewsCount;
      entry.whatsappClicks += p.whatsappClicks;
      entry.checkinsCount += p.checkinsCount;
      categoryMap.set(cat, entry);
    }

    const categoryBreakdown = Array.from(categoryMap.values()).sort(
      (a, b) =>
        b.viewsCount + b.whatsappClicks * 2 - (a.viewsCount + a.whatsappClicks * 2) ||
        b.placesCount - a.placesCount
    );

    const topPlaces = places
      .map((p) => {
        const engagementScore = p.whatsappClicks * 3 + p.checkinsCount * 2 + p.viewsCount;
        const conversionPct =
          p.viewsCount > 0
            ? Number((((p.whatsappClicks + p.checkinsCount) / p.viewsCount) * 100).toFixed(1))
            : 0;
        return {
          id: p.id,
          place_id: String(p.id),
          name: p.name,
          category: p.category,
          image_url: p.imageUrl,
          is_partner: p.isPartner,
          offer_title: p.offerTitle,
          views_count: p.viewsCount,
          whatsapp_clicks: p.whatsappClicks,
          checkins_count: p.checkinsCount,
          conversion_pct: conversionPct,
          engagement_score: engagementScore,
        };
      })
      .sort(
        (a, b) =>
          b.engagement_score - a.engagement_score ||
          Number(b.is_partner) - Number(a.is_partner) ||
          a.id - b.id
      )
      .slice(0, 10);

    const partnerCoords = places.filter(
      (p) => (p.isPartner || Boolean(p.offerTitle)) && p.lat !== null && p.lng !== null
    );

    const topRoutes = routes
      .map((r) => {
        const geo = r.coordinates as { coordinates?: number[][] } | null;
        const pts = Array.isArray(geo?.coordinates) ? geo!.coordinates : [];
        const startPt = pts.length > 0 ? pts[0] : null;
        const endPt = pts.length > 1 ? pts[pts.length - 1] : startPt;

        let nearbyPartnersCount = 0;
        if (startPt || endPt) {
          nearbyPartnersCount = partnerCoords.filter((p) => {
            const pLat = Number(p.lat);
            const pLng = Number(p.lng);
            const nearStart =
              startPt && startPt.length >= 2
                ? haversineMeters(startPt[1], startPt[0], pLat, pLng) <= 750
                : false;
            const nearEnd =
              endPt && endPt.length >= 2
                ? haversineMeters(endPt[1], endPt[0], pLat, pLng) <= 750
                : false;
            return nearStart || nearEnd;
          }).length;
        }

        const engagementScore = r.startsCount * 2 + r.viewsCount;
        return {
          id: r.id,
          name: r.name,
          difficulty: r.difficulty || 'Fácil',
          color: r.color,
          distance_km: r.calculateDistanceKm(),
          distance_label: r.getDistanceLabel(),
          duration: r.duration || String(r.getEstimatedDurationMinutes()),
          views_count: r.viewsCount,
          starts_count: r.startsCount,
          nearby_partners_count: nearbyPartnersCount,
          engagement_score: engagementScore,
        };
      })
      .sort((a, b) => b.engagement_score - a.engagement_score || b.distance_km - a.distance_km)
      .slice(0, 10);

    const unclaimedOpportunities = places
      .filter((p) => !p.isPartner)
      .map((p) => ({
        id: p.id,
        place_id: String(p.id),
        name: p.name,
        category: p.category,
        formatted_address: p.formattedAddress,
        views_count: p.viewsCount,
        checkins_count: p.checkinsCount,
      }))
      .sort((a, b) => b.views_count + b.checkins_count * 2 - (a.views_count + a.checkins_count * 2))
      .slice(0, 6);

    return {
      kpis: {
        totalPlaces,
        partnerPlaces,
        placesWithOffers,
        totalRoutes,
        totalRouteKm,
        totalPosters,
        totalEvents,
        totalPlaceViews,
        totalRouteViews,
        totalRouteStarts,
        totalWhatsappClicks,
        totalCheckins,
        conversionViewToWhatsappPct,
        conversionViewToCheckinPct,
      },
      funnel,
      categoryBreakdown,
      topPlaces,
      topRoutes,
      unclaimedOpportunities,
    };
  }
}
