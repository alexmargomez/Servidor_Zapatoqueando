export type RouteDifficultyLevel = 'Fácil' | 'Media' | 'Difícil' | 'Experto'

export interface PlaceLocation {
  lat: number | null
  lng: number | null
}

export interface PlaceItem {
  id?: number
  place_id: string
  name: string
  description?: string | null
  formatted_address?: string | null
  image_url?: string | null
  category?: string
  rating?: number | null
  user_ratings_total?: number | null
  location?: PlaceLocation
  lat?: number | null
  lng?: number | null
  is_partner?: boolean
  whatsapp?: string | null
  offer_title?: string | null
  offer_code?: string | null
  specialty?: string | null
  schedule?: string | null
  price_range?: string | null
  views_count?: number
  whatsapp_clicks?: number
  checkins_count?: number
}

export interface PosterItem {
  id: number
  title: string
  description?: string | null
  imageurl?: string | null
  image_url?: string | null
  type?: 'event' | 'business' | string
  media_type?: 'video' | 'image'
  order_index?: number
  event_date?: string | null
  linked_place_id?: number | string | null
  likes_count?: number
  views_count?: number
}

export interface RouteSegmentItem {
  index?: number
  coords?: [number, number][]
  difficulty: RouteDifficultyLevel
  color: string
  weight?: number
  distance_km?: number
  duration_min?: number
}

export interface DifficultyBreakdownItem {
  difficulty: RouteDifficultyLevel | string
  color: string
  distance_km: number
  percentage: number
  percent?: number
}

export interface RouteGeometry {
  type: 'LineString'
  coordinates: [number, number][]
  segments?: RouteSegmentItem[]
}

export interface RouteFeatureProperties {
  id: number
  route_id?: number
  name: string
  description?: string | null
  duration?: string | number | null
  distance_km?: number
  distance_label?: string
  difficulty?: RouteDifficultyLevel | string
  color?: string
  segments?: RouteSegmentItem[]
  difficulty_breakdown?: DifficultyBreakdownItem[]
  views_count?: number
  starts_count?: number
}

export interface RouteGeoJsonFeature {
  type: 'Feature'
  geometry: RouteGeometry
  properties: RouteFeatureProperties
}

export interface RouteViewModel extends RouteFeatureProperties {
  coordinates: [number, number][]
  segments: RouteSegmentItem[]
  difficulty_breakdown: DifficultyBreakdownItem[]
  distance_km: number
  distance_label: string
  startCoord: [number, number] | null
  endCoord: [number, number] | null
  nearbyStopsCount: number
}

export interface PassportStamp {
  place_id: string
  name: string
  category?: string
  date: string
}

export interface DashboardPlaceMetric {
  id: number
  place_id: string
  name: string
  category: string
  image_url: string | null
  is_partner: boolean
  offer_title: string | null
  views_count: number
  whatsapp_clicks: number
  checkins_count: number
  conversion_pct: number
  engagement_score: number
}

export interface DashboardRouteMetric {
  id: number
  name: string
  difficulty: string
  color: string
  distance_km: number
  distance_label: string
  duration: string
  views_count: number
  starts_count: number
  nearby_partners_count: number
  engagement_score: number
}

export interface DashboardCategoryMetric {
  category: string
  placesCount: number
  partnersCount: number
  viewsCount: number
  whatsappClicks: number
  checkinsCount: number
}

export interface DashboardFunnelStep {
  stage: string
  label: string
  count: number
  percentage: number
  description: string
}

export interface DashboardUnclaimedOpportunity {
  id: number
  place_id: string
  name: string
  category: string
  formatted_address: string | null
  views_count: number
  checkins_count: number
}

export interface DashboardSummary {
  kpis: {
    totalPlaces: number
    partnerPlaces: number
    placesWithOffers: number
    totalRoutes: number
    totalRouteKm: number
    totalPosters: number
    totalEvents: number
    totalPlaceViews: number
    totalRouteViews: number
    totalRouteStarts: number
    totalWhatsappClicks: number
    totalCheckins: number
    conversionViewToWhatsappPct: number
    conversionViewToCheckinPct: number
  }
  funnel: DashboardFunnelStep[]
  categoryBreakdown: DashboardCategoryMetric[]
  topPlaces: DashboardPlaceMetric[]
  topRoutes: DashboardRouteMetric[]
  unclaimedOpportunities: DashboardUnclaimedOpportunity[]
}
