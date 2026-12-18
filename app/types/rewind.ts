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
  data: RewindDocumentData
  account_id: string
  created_at: string
  updated_at: string
}

export interface RewindDocumentData {
  pulsar?: RewindPulsarPayload
  sphere?: RewindSpherePayload
  stargate?: RewindStargatePayload
  metoer?: RewindMetoerPayload
  drive?: RewindDrivePayload
  messager?: RewindMessagerPayload
  valve?: RewindValvePayload
  ideask?: RewindIdeaskPayload
  flywheel?: RewindFlywheelPayload
  persona?: RewindPersonaPayload
  express?: RewindExpressPayload
  elecpostal?: RewindElecpostalPayload
  summaries?: RewindSummaries
  [key: string]: unknown
}

// Persona-written prose stored under the reserved `data.summaries` key.
export interface RewindSummaries {
  overall?: string
  sections?: Record<string, string>
}

// Shared shape for Pulsar's ranked entities (tracks, creators, active day).
export interface RewindTopEntity {
  name: string
  subtitle?: string | null
  count: number
  seconds?: number
  artwork_url?: string | null
}

// Pulsar's own payload inside the document (the playback stats).
export interface RewindPulsarPayload {
  account_id?: string
  domain?: string | null
  total_scrobbles?: number
  total_seconds?: number
  top_items?: RewindTopEntity[]
  top_creators?: RewindTopEntity[]
  domain_breakdown?: Record<string, number>
  days_active?: number
  most_active_day?: RewindTopEntity | null
}

// Sphere's payload inside the document (the social highlights).
export interface RewindSpherePayload {
  total_post_count?: number
  total_upvote_count?: number
  top_words?: Array<{ word: string; count: number }>
  most_productive_day?: { date: string; post_count: number } | null
  monthly_posts?: Array<{ month: string; count: number }>
  most_popular_post?: {
    id?: string
    title?: string | null
    description?: string | null
    slug?: string | null
    content?: string | null
    upvotes: number
    publisher_id?: string
  } | null
  most_loved_publisher?: {
    publisher: { id: string; name: string; nick: string }
    upvote_counts: number
  } | null
  most_loved_audience?: { account_id: string; upvote_counts: number } | null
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
  top_topics?: Array<{ topic: string; count: number }>
}

// DysonFS' payload inside the document (the uploads).
export interface RewindDrivePayload {
  file_count?: number
  total_bytes?: number
  type_breakdown?: Array<{ category: string; count: number; bytes: number }>
  largest_file?: { name: string; size: number; mime_type?: string } | null
}

export interface RewindChatRef {
  id: string
  name?: string | null
}

export interface RewindMessagerCallPartner {
  account_id: string
  username?: string | null
  nick?: string | null
  duration: number
}

// Messager's payload inside the document (messages & calls).
export interface RewindMessagerPayload {
  total_messages_sent?: number
  active_chats?: number
  busiest_day?: { date: string; count: number } | null
  top_words?: Array<{ word: string; count: number }>
  top_chats?: Array<{
    chat: RewindChatRef
    is_direct?: boolean
    message_counts: number
  }>
  most_messaged_chat?: {
    chat: RewindChatRef
    message_counts: number
  } | null
  most_messaged_direct_chat?: {
    chat: RewindChatRef
    message_counts: number
  } | null
  most_called_chat?: {
    chat: RewindChatRef
    duration: number
  } | null
  most_called_chat_top_members?: RewindMessagerCallPartner[]
  most_called_accounts?: RewindMessagerCallPartner[]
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
