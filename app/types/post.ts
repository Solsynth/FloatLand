import { z } from "zod";

/**
 * A Solian file object as embedded in post payloads.
 *
 * The services serialize through Go's `omitempty`, so a field that happens to
 * hold its zero value is *absent* rather than false/empty: `has_compression`
 * and `has_thumbnail` vanish when unset, and `name` vanishes for uploads that
 * carried no filename (realm icons, avatars, favicons). Defaults keep the
 * parsed shape uniform while accepting the sparse wire form — a required
 * `.string()` here rejects a whole response over one absent key.
 */
export const FileAttachmentSchema = z.object({
  id: z.string(),
  name: z.string().default(""),
  url: z.string().nullable().optional(),
  mimeType: z.string(),
  hasCompression: z.boolean().default(false),
  hasThumbnail: z.boolean().default(false),
  fileMeta: z.record(z.string(), z.unknown()),
});
export type FileAttachment = z.infer<typeof FileAttachmentSchema>;

export const ProfileSchema = z.object({
  id: z.string(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  bio: z.string().nullable(),
  picture: FileAttachmentSchema.nullable(),
  background: FileAttachmentSchema.nullable(),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const AccountSchema = z.object({
  id: z.string(),
  name: z.string(),
  nick: z.string().nullable(),
  profile: ProfileSchema.nullable(),
});
export type Account = z.infer<typeof AccountSchema>;

export const PublisherSchema = z.object({
  id: z.string(),
  name: z.string(),
  nick: z.string().nullable(),
  bio: z.string().nullable(),
  picture: FileAttachmentSchema.nullable(),
  background: FileAttachmentSchema.nullable(),
  verification: z
    .object({
      type: z.number(),
      title: z.string().nullable(),
      description: z.string().nullable(),
      verifiedBy: z.string().nullable(),
    })
    .nullable(),
  account: AccountSchema.nullable(),
  stat: z
    .object({
      totalPosts: z.number(),
      totalSubscribers: z.number(),
      totalViews: z.number(),
    })
    .optional(),
  createdAt: z.string(),
});
export type Publisher = z.infer<typeof PublisherSchema>;

/**
 * A publisher-scoped, manually curated set of posts. Post payloads carry the
 * subset owned by the post's own publisher as `publisher_collections`.
 */
export const PostCollectionSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string().nullable(),
  description: z.string().nullable(),
  publisherId: z.string(),
  background: FileAttachmentSchema.nullable().optional(),
  icon: FileAttachmentSchema.nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type PostCollection = z.infer<typeof PostCollectionSchema>;

export const TagSchema = z.object({
  id: z.string(),
  slug: z.string(),
  /** Unset for tags created without a display name; callers fall back to `slug`. */
  name: z.string().nullable(),
});
export type Tag = z.infer<typeof TagSchema>;

export const CategorySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  color: z.string().nullable(),
});
export type Category = z.infer<typeof CategorySchema>;

export const PostEmbedViewSchema = z.object({
  uri: z.string(),
  aspectRatio: z.number().nullable().optional(),
  renderer: z.number().optional().default(0),
});
export type PostEmbedView = z.infer<typeof PostEmbedViewSchema>;

/**
 * A livestream preview (GET /sphere/livestreams/{id}).
 *
 * Only the public projection is modelled: the endpoint strips ingest keys for
 * anyone who is not an editor, and the card never needs them.
 */
export interface LivestreamSummary {
  id: string;
  title: string | null;
  description: string | null;
  slug: string | null;
  status: number;
  visibility: number;
  viewerCount: number;
  peakViewerCount: number;
  thumbnail: unknown;
  publisher?: {
    id: string;
    name: string;
    nick: string;
    picture?: { id: string } | null;
  } | null;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string | null;
}

/** A notable day row (GET /passport/notable-days/{id}). */
export interface NotableDaySummary {
  id: string;
  name: string;
  description: string | null;
  localName: string | null;
  startDate: string | null;
  endDate: string | null;
  isAllDay: boolean;
  region: string;
  tags: number[];
}

export const SurveyOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string().nullable().optional(),
  order: z.number().optional().default(0),
});
export type SurveyOption = z.infer<typeof SurveyOptionSchema>;

export const SurveyQuestionSchema = z.object({
  id: z.string(),
  type: z.number(),
  options: z.array(SurveyOptionSchema).nullable().optional(),
  title: z.string(),
  description: z.string().nullable().optional(),
  order: z.number().optional().default(0),
  isRequired: z.boolean().optional().default(false),
  maxSelections: z.number().nullable().optional(),
  maxLength: z.number().nullable().optional(),
  minValue: z.number().nullable().optional(),
  maxValue: z.number().nullable().optional(),
});
export type SurveyQuestion = z.infer<typeof SurveyQuestionSchema>;

export const SurveyAnswerSchema = z.object({
  id: z.string().optional(),
  answer: z.record(z.string(), z.unknown()).optional().default({}),
});
export type SurveyAnswer = z.infer<typeof SurveyAnswerSchema>;

export const SurveyWithStatsSchema = z.object({
  id: z.string(),
  title: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  endedAt: z.string().nullable().optional(),
  publisherId: z.string().optional(),
  status: z.number().optional().default(1),
  questions: z.array(SurveyQuestionSchema).optional().default([]),
  userAnswer: SurveyAnswerSchema.nullable().optional(),
  stats: z.record(z.string(), z.unknown()).optional().default({}),
});
export type SurveyWithStats = z.infer<typeof SurveyWithStatsSchema>;

export interface Post {
  id: string
  title: string | null
  description: string | null
  content: string
  contentType: number
  publishedAt: string
  visibility: number
  boostCount: number
  upvotes: number
  downvotes: number
  repliesCount: number
  reactionsCount: Record<string, number>
  reactionsMade: Record<string, boolean> | null
  viewsUnique: number
  viewsTotal: number
  isTruncated: boolean
  publisher: Publisher
  attachments: FileAttachment[]
  tags: Tag[]
  /**
   * Collections owned by the post's publisher that contain this post.
   * Hydrated by the backend on post read endpoints (`publisher_collections`).
   */
  publisherCollections?: PostCollection[] | null
  repliedPost: Post | null
  forwardedPost: Post | null
  /** Actor whose boost surfaced this post in a feed (posts.new.boosted). */
  boostedBy?: Account | null
  /** When the current user boosted this post (null when not boosted). */
  boostedAt?: string | null
  /** Set when the referenced (replied/forwarded) post no longer exists. */
  repliedGone?: boolean
  forwardedGone?: boolean
  /**
   * Chain head this post belongs to, as its child (`chained_post_id`).
   *
   * Chains are flat: every member carries the head, a head carries none.
   */
  chainedPostId?: string | null
  /**
   * Members chained under this post, in publication order.
   *
   * Hydrated by the server for chain heads only: a member always arrives with
   * `[]` here and its head in `chainedPostId`.
   */
  chainedPosts?: Post[] | null
  /** Number of members in `chainedPosts` as gated for the current viewer. */
  chainedCount?: number
  sponsored?: boolean
  pinMode?: number | null
  awardedScore?: number
  featuredRecords?: unknown[] | null
  fediverseUri?: string | null
  isBookmarked?: boolean
  realm?: {
    id: string
    slug: string
    name: string
  } | null
  meta?: {
    embeds?: unknown[]
    [key: string]: unknown
  } | null
  metadata?: {
    embeds?: unknown[]
    [key: string]: unknown
  } | null
  embedView?: PostEmbedView | null
  resourceIdentifier: string
  createdAt: string
  editedAt: string | null
  updatedAt: string
  type?: number
}

export const PostSchema: z.ZodType<Post> = z.lazy(() =>
  z.object({
    id: z.string(),
    title: z.string().nullable(),
    description: z.string().nullable(),
    content: z.string(),
    contentType: z.number(),
    publishedAt: z.string(),
    visibility: z.number(),
    boostCount: z.number(),
    upvotes: z.number(),
    downvotes: z.number(),
    repliesCount: z.number(),
    reactionsCount: z.record(z.string(), z.number()),
    reactionsMade: z.record(z.string(), z.boolean()).nullable(),
    viewsUnique: z.number(),
    viewsTotal: z.number(),
    isTruncated: z.boolean(),
    publisher: PublisherSchema,
    attachments: z.array(FileAttachmentSchema),
    tags: z.array(TagSchema),
    publisherCollections: z.array(PostCollectionSchema).nullable().optional(),
    repliedPost: PostSchema.nullable(),
    forwardedPost: PostSchema.nullable(),
    boostedBy: AccountSchema.nullable().optional(),
    boostedAt: z.string().nullable().optional(),
    repliedGone: z.boolean().optional(),
    forwardedGone: z.boolean().optional(),
    chainedPostId: z.string().nullable().optional(),
    chainedPosts: z.array(PostSchema).nullable().optional(),
    chainedCount: z.number().optional(),
    sponsored: z.boolean().optional(),
    pinMode: z.number().nullable().optional(),
    awardedScore: z.number().optional(),
    featuredRecords: z.array(z.unknown()).nullable().optional(),
    fediverseUri: z.string().nullable().optional(),
    isBookmarked: z.boolean().optional(),
    realm: z
      .object({
        id: z.string(),
        slug: z.string(),
        name: z.string(),
      })
      .nullable()
      .optional(),
    meta: z
      .object({ embeds: z.array(z.unknown()).optional() })
      .catchall(z.unknown())
      .nullable()
      .optional(),
    metadata: z
      .object({ embeds: z.array(z.unknown()).optional() })
      .catchall(z.unknown())
      .nullable()
      .optional(),
    embedView: PostEmbedViewSchema.nullable().optional(),
    resourceIdentifier: z.string(),
    createdAt: z.string(),
    editedAt: z.string().nullable(),
    updatedAt: z.string(),
    type: z.number().optional(),
  }),
);

// Timeline types
export const SnTimelineEventSchema = z.object({
  id: z.string(),
  type: z.string(),
  resourceIdentifier: z.string(),
  data: z.unknown(),
  createdAt: z.string(),
  updatedAt: z.string(),
  deletedAt: z.string().nullable(),
});
export type SnTimelineEvent = z.infer<typeof SnTimelineEventSchema>;

export interface SnPresenceActivity {
  id: string
  type: number
  manualId: string | null
  title: string | null
  subtitle: string | null
  caption: string | null
  titleUrl: string | null
  subtitleUrl: string | null
  smallImage: string | null
  largeImage: string | null
  meta: Record<string, unknown> | null
  leaseMinutes: number
  leaseExpiresAt: string
  accountId: string
  account?: Account | null
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export enum SnAccountStatusType {
  defaultType = 0,
  busy = 1,
  doNotDisturb = 2,
  invisible = 3,
}

export interface SnAccountStatus {
  id: string
  accountId: string
  type: SnAccountStatusType
  isOnline: boolean
  isIdleOrOnline: boolean
  isInvisible: boolean
  isAutomated: boolean
  label: string | null
  symbol: string | null
  attitude: number
  account?: Account | null
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface SnWebArticle {
  id: string
  url: string
  title: string | null
  description: string | null
  image: string | null
  siteName: string | null
  author: string | null
  publishedAt: string | null
  createdAt: string
}

export interface DiscoveryItem {
  type: string
  data: Record<string, unknown>
  rank?: string
  reasons?: string[]
  score?: number
}

export interface DiscoveryData {
  items: DiscoveryItem[]
  kind?: string
}

export const TimelineResultSchema = z.object({
  items: z.array(SnTimelineEventSchema).default([]),
  nextCursor: z.string().nullable().default(null),
  mode: z.string().default("personalized"),
});
export type TimelineResult = z.infer<typeof TimelineResultSchema>;

/** Raw threaded-reply node from the API (normalized by fetchPostRepliesThreaded). */
export const ThreadedReplyNodeSchema = z.object({
  post: PostSchema,
  depth: z.number().optional(),
  parentId: z.string().nullable().optional(),
});

/** Client-side normalized threaded-reply node. */
export interface ThreadedReplyNode {
  post: Post;
  depth: number;
  parentId: string | null;
}

export const ReactionSchema = z.object({
  symbol: z.string(),
  attitude: z.number(),
  count: z.number(),
});
export type Reaction = z.infer<typeof ReactionSchema>;

const ReactionAccountSchema = z.object({
  id: z.string(),
  name: z.string(),
  nick: z.string(),
  profile: z.object({ picture: z.object({ id: z.string() }).optional() }),
});

export const PostReactionSchema = z.object({
  id: z.string(),
  postId: z.string(),
  symbol: z.string(),
  attitude: z.number(),
  accountId: z.string().optional(),
  actorId: z.string().optional(),
  account: ReactionAccountSchema.optional(),
  createdAt: z.string(),
});
export type PostReaction = z.infer<typeof PostReactionSchema>;

export const BoostSchema = z.object({
  id: z.string(),
  postId: z.string(),
  accountId: z.string().optional(),
  actorId: z.string().optional(),
  account: ReactionAccountSchema.optional(),
  boostedAt: z.string(),
});
export type Boost = z.infer<typeof BoostSchema>;

export const PublisherSubscriptionStatusSchema = z.object({
  status: z.enum(["none", "pending", "following", "subscribed"]),
  isPending: z.boolean(),
  subscription: z
    .object({
      isActive: z.boolean(),
      notify: z.boolean(),
    })
    .optional(),
});
export type PublisherSubscriptionStatus = z.infer<typeof PublisherSubscriptionStatusSchema>;

/** Publisher activity heatmap (GET /sphere/publishers/{name}/heatmap). */
export const HeatmapDataSchema = z.object({
  startDate: z.string(),
  endDate: z.string(),
  data: z.record(z.string(), z.number()),
});
export type HeatmapData = z.infer<typeof HeatmapDataSchema>;
