import { z } from "zod";
import { FileAttachmentSchema } from "./post";
import { SnAccountSchema } from "./auth";

/**
 * A realm as `/passport/realms` serializes it.
 *
 * `verification` is omitted — not `null` — for an unverified realm, because
 * the passport service marshals it through Go's `omitempty`. Only verified
 * realms carry the key at all, so it must be optional rather than merely
 * nullable or every list response fails validation.
 */
export const RealmSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  picture: FileAttachmentSchema.nullish(),
  background: FileAttachmentSchema.nullish(),
  isPublic: z.boolean().default(true),
  isCommunity: z.boolean().default(true),
  boostPoints: z.number().default(0),
  boostLevel: z.number().default(0),
  verification: z
    .object({
      type: z.number(),
      title: z.string().nullish(),
      description: z.string().nullish(),
      verifiedBy: z.string().nullish(),
    })
    .nullish(),
});
export type Realm = z.infer<typeof RealmSchema>;

export const RealmLabelSchema = z.object({
  id: z.string(),
  realmId: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  icon: z.string().nullish(),
  color: z.string().nullish(),
  createdAt: z.string().nullish(),
});
export type RealmLabel = z.infer<typeof RealmLabelSchema>;

export const RealmMemberSchema = z.object({
  id: z.string().optional(),
  accountId: z.string(),
  realmId: z.string(),
  role: z.number().default(0),
  nick: z.string().nullish(),
  bio: z.string().nullish(),
  labelId: z.string().nullish(),
  level: z.number().default(0),
  experience: z.number().default(0),
  levelingProgress: z.number().default(0),
  joinedAt: z.string().nullish(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
  account: SnAccountSchema.nullish(),
  label: RealmLabelSchema.nullish(),
  realm: RealmSchema.nullish(),
});
export type RealmMember = z.infer<typeof RealmMemberSchema>;

export const RealmBoostStatusSchema = z.object({
  boostPoints: z.number(),
  boostLevel: z.number(),
  labelCap: z.number(),
  expiresAfterDays: z.number(),
  supportedCurrencies: z.array(z.string()),
  defaultCurrency: z.string(),
});
export type RealmBoostStatus = z.infer<typeof RealmBoostStatusSchema>;

export const RealmBoostLeaderboardEntrySchema = z.object({
  accountId: z.string(),
  totalPoints: z.number(),
  account: SnAccountSchema.optional(),
});
export type RealmBoostLeaderboardEntry = z.infer<typeof RealmBoostLeaderboardEntrySchema>;

export const RealmInviteSchema = z.object({
  id: z.string(),
  realmId: z.string(),
  accountId: z.string(),
  role: z.number(),
  invitedBy: z.string(),
  createdAt: z.string(),
  realm: RealmSchema.optional(),
  invitedByAccount: SnAccountSchema.optional(),
});
export type RealmInvite = z.infer<typeof RealmInviteSchema>;
