// The yearly Rewind entry stored by Pulsar: one JSON document per account
// and year, stitching one payload per fleet service behind its service id
// (e.g. `data.pulsar.top_items`, `data.sphere.total_post_count`).
export type RewindVisibility = 'private' | 'unlisted' | 'public'

export interface RewindEntry {
  id: string
  year: number
  schema_version: number
  visibility: RewindVisibility
  share_code?: string | null
  data: Record<string, any>
  account_id: string
  created_at: string
  updated_at: string
}

// Persona-written prose stored under the reserved `data.summaries` key.
export interface RewindSummaries {
  overall?: string
  sections?: Record<string, string>
}

// Pulsar's own payload inside the document (the playback stats).
export interface RewindPulsarPayload {
  total_scrobbles?: number
  total_seconds?: number
  domains?: Array<{ domain: string; scrobbles: number; seconds: number }>
  top_items?: Array<{
    title: string
    subtitle?: string | null
    domain?: string
    artwork_url?: string | null
    count: number
  }>
}

// Sphere's payload inside the document (the social highlights).
export interface RewindSpherePayload {
  total_post_count?: number
  total_upvote_count?: number
  top_words?: Array<{ word: string; count: number }>
  most_productive_day?: { date: string; post_count: number } | null
  most_popular_post?: { title?: string | null; slug?: string | null; upvotes: number } | null
}

// Stargate's payload inside the document (the identity activity).
export interface RewindStargatePayload {
  max_check_in_streak?: number
  check_in_completeness?: number
  most_active_day?: string | null
  most_active_weekday?: string | null
  latest_active_time?: string | null
}

// Metoer's payload inside the document (the notifications).
export interface RewindMetoerPayload {
  total_count?: number
  unread_count?: number
  top_topic?: string | null
}

// DysonFS' payload inside the document (the uploads).
export interface RewindDrivePayload {
  file_count?: number
  total_bytes?: number
}

// Valve's payload inside the document (workspaces & quota).
export interface RewindValvePayload {
  workspaces_owned?: number
  workspaces_joined?: number
  quota_grants?: number
  quota_granted_mb?: number
}

// Ideask's payload inside the document (tasks & pages).
export interface RewindIdeaskPayload {
  tasks_assigned?: number
  tasks_completed?: number
  comments_written?: number
  pages_created?: number
}

// Flywheel's payload inside the document (encrypted blob uploads).
export interface RewindFlywheelPayload {
  revisions_uploaded?: number
  blobs_updated?: number
  bytes_uploaded?: number
}

// Persona's payload inside the document (conversations & tokens).
export interface RewindPersonaPayload {
  conversations_started?: number
  messages_sent?: number
  runs_completed?: number
  input_tokens?: number
  output_tokens?: number
}

// Express's payload inside the document (marketplace activity).
export interface RewindExpressPayload {
  reviews_written?: number
  upload_keys_created?: number
}

// ElecPostal's payload inside the document (mail activity).
export interface RewindElecpostalPayload {
  mailboxes_created?: number
  emails_received?: number
  emails_sent?: number
  total_bytes?: number
}

export const REWIND_VISIBILITIES: RewindVisibility[] = ['private', 'unlisted', 'public']
