import { GetDashboardSummaryUseCase } from '../../../src/modules/dashboard/application/use-cases/get-dashboard-summary.use-case';
import { PlaceEntity } from '../../../src/modules/places/domain/entities/place.entity';
import { RouteEntity } from '../../../src/modules/routes/domain/entities/route.entity';
import { PosterEntity } from '../../../src/modules/posters/domain/entities/poster.entity';

describe('GetDashboardSummaryUseCase', () => {
  it('should compute executive KPIs, conversion funnel, category breakdown, and B2B rankings accurately', async () => {
    const mockPlaces = [
      new PlaceEntity({
        id: 1,
        placeId: 'p-1',
        name: 'Café del Clima de Seda',
        rating: 4.9,
        userRatingsTotal: 80,
        formattedAddress: 'Parque Principal',
        imageUrl: '/uploads/cafe.jpg',
        lat: 6.8168,
        lng: -73.2686,
        category: 'CafeBar',
        description: 'Café de origen santandereano',
        isPartner: true,
        whatsapp: '573001112233',
        offerTitle: 'Postre de cidra de cortesía',
        offerCode: 'CAFE10',
        viewsCount: 100,
        whatsappClicks: 25,
        checkinsCount: 15,
      }),
      new PlaceEntity({
        id: 2,
        placeId: 'p-2',
        name: 'Mirador Guane',
        rating: 4.8,
        userRatingsTotal: 210,
        formattedAddress: 'Salida veredal',
        imageUrl: null,
        lat: 6.825,
        lng: -73.275,
        category: 'Lugares turísticos',
        description: 'Vista al cañón',
        isPartner: false,
        viewsCount: 50,
        whatsappClicks: 0,
        checkinsCount: 10,
      }),
    ];

    const mockRoutes = [
      new RouteEntity({
        id: 10,
        name: 'Sendero Real de Lengerke',
        description: 'Camino patrimonial',
        duration: '60',
        difficulty: 'Media',
        color: '#f97316',
        coordinates: {
          type: 'LineString',
          coordinates: [
            [-73.2686, 6.8168],
            [-73.275, 6.825],
          ],
        },
        viewsCount: 40,
        startsCount: 12,
      }),
    ];

    const mockPosters = [
      new PosterEntity({
        id: 1,
        title: 'Festival de Danzas',
        description: 'Evento cultural anual',
        imageUrl: '/uploads/fest.jpg',
        type: 'event',
        orderIndex: 0,
      }),
    ];

    const useCase = new GetDashboardSummaryUseCase(
      {
        findAll: jest.fn().mockResolvedValue(mockPlaces),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      {
        findAll: jest.fn().mockResolvedValue(mockRoutes),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      {
        findAll: jest.fn().mockResolvedValue(mockPosters),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      }
    );

    const summary = await useCase.execute();

    expect(summary.kpis.totalPlaces).toBe(2);
    expect(summary.kpis.partnerPlaces).toBe(1);
    expect(summary.kpis.placesWithOffers).toBe(1);
    expect(summary.kpis.totalPlaceViews).toBe(150);
    expect(summary.kpis.totalWhatsappClicks).toBe(25);
    expect(summary.kpis.totalCheckins).toBe(25);
    expect(summary.kpis.totalRouteViews).toBe(40);
    expect(summary.kpis.totalRouteStarts).toBe(12);
    expect(summary.kpis.totalEvents).toBe(1);

    expect(summary.funnel).toHaveLength(4);
    expect(summary.funnel[0].count).toBe(190);

    expect(summary.topPlaces[0].name).toBe('Café del Clima de Seda');
    expect(summary.topPlaces[0].is_partner).toBe(true);

    expect(summary.topRoutes[0].name).toBe('Sendero Real de Lengerke');
    expect(summary.topRoutes[0].nearby_partners_count).toBe(1);

    expect(summary.unclaimedOpportunities).toHaveLength(1);
    expect(summary.unclaimedOpportunities[0].name).toBe('Mirador Guane');
  });
});
