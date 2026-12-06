export interface PulsarDomainStat {
  domain: string
  scrobbles: number
  seconds: number
}

export interface PulsarStats {
  total_scrobbles: number
  total_seconds: number
  domains?: PulsarDomainStat[]
}

export interface PulsarSession {
  id: string
  domain: string
  title: string
  subtitle?: string | null
  caption?: string | null
  artwork_url?: string | null
  duration_seconds?: number | null
  position_seconds?: number | null
  status?: string
  started_at?: string
}

export interface PulsarCatalogItem {
  id: string
  urn?: string
  domain: string
  title: string
  subtitle?: string | null
  caption?: string | null
  artwork_url?: string | null
  duration_seconds?: number | null
}

export interface PulsarCollectionItem {
  id: string
  collection_id: string
  catalog_id?: string | null
  position: number
  note?: string | null
  rating?: number | null
  status?: string | null
  progress?: number | null
  volume_progress?: number | null
  catalog_item?: PulsarCatalogItem | null
}

export interface PulsarShelf {
  id: string
  account_id: string
  domain: string
  kind: string
  name: string
  description?: string | null
  is_public: boolean
  artwork_url?: string | null
  items?: PulsarCollectionItem[]
}

export interface PulsarScrobble {
  id: string
  domain: string
  title: string
  subtitle?: string | null
  caption?: string | null
  artwork_url?: string | null
  duration_seconds?: number | null
  listened_seconds?: number | null
  played_at?: string | null
  scrobbled_at?: string | null
  catalog_id?: string | null
  catalog_item?: PulsarCatalogItem | null
}

export interface PulsarRewindTopItem {
  title: string
  subtitle?: string | null
  domain?: string
  artwork_url?: string | null
  count: number
}

export interface PulsarRewind {
  year: number
  total_scrobbles: number
  total_seconds: number
  domains?: PulsarDomainStat[]
  top_items?: PulsarRewindTopItem[]
}

export interface PulsarExternalLink {
  platform: string
  label: string
  url: string
}

export interface PulsarAlbumTrack {
  recording_mbid?: string
  title: string
  artist?: string
  disc?: number
  position?: number
  length_ms?: number
}

export interface PulsarCreatorCredit {
  name: string
  role?: string
}

export interface PulsarUnifiedMedia {
  id: string
  urn: string
  domain: string
  slug: string
  title: string
  subtitle?: string
  caption?: string
  description?: string
  artwork_url?: string
  banner_url?: string
  duration_seconds?: number
  release_date?: string
  genres?: string[]
  external_ids?: Record<string, string>
  external_links?: PulsarExternalLink[]
  creators?: PulsarCreatorCredit[]
  tracks?: PulsarAlbumTrack[]
  bio?: string
  bio_source?: string
  image_url?: string
  share_url?: string
  scrobble_count: number
  active_listener_count: number
}

export interface PulsarReview {
  id: string
  account_id: string
  catalog_id: string
  rating?: number | null
  body?: string | null
  created_at: string
  updated_at?: string
}

export interface PulsarReviewStats {
  average?: number
  average_rating?: number
  count: number
  review_count?: number
  distribution?: Record<string, number>
  status_counts?: Record<string, number>
  tracker_count?: number
  scrobble_count?: number
}
