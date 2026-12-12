import { z } from "zod";
import { FileAttachmentSchema } from "./post";
import { SnAccountSchema } from "./auth";
import { RealmLabelSchema, RealmSchema } from "./realm";

export const ChatMemberSchema = z.object({
  id: z.string(),
  chatRoomId: z.string().nullish(),
  accountId: z.string(),
  username: z.string().nullish(),
  nick: z.string().nullish(),
  notify: z.number().nullish(),
  joinedAt: z.string().nullish(),
  realmNick: z.string().nullish(),
  realmBio: z.string().nullish(),
  realmExperience: z.number().nullish(),
  realmLevel: z.number().nullish(),
  realmLevelingProgress: z.number().nullish(),
  realmLabel: RealmLabelSchema.nullish(),
  account: SnAccountSchema.nullish(),
});
export type ChatMember = z.infer<typeof ChatMemberSchema>;

export const ChatRoomSchema = z.object({
  id: z.string(),
  name: z.string().nullish(),
  description: z.string().nullish(),
  slug: z.string().nullish(),
  type: z.number().default(0),
  encryptionMode: z.number().default(0),
  isPublic: z.boolean().default(false),
  isCommunity: z.boolean().default(false),
  picture: FileAttachmentSchema.nullish(),
  background: FileAttachmentSchema.nullish(),
  realmId: z.string().nullish(),
  accountId: z.string().nullish(),
  realm: RealmSchema.nullish(),
  members: z.array(ChatMemberSchema).nullish(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
});
export type ChatRoom = z.infer<typeof ChatRoomSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  roomSequence: z.number().nullish(),
  type: z.string().default("text"),
  content: z.string().nullish(),
  meta: z.record(z.string(), z.unknown()).nullish(),
  membersMentioned: z.array(z.string()).nullish(),
  editedAt: z.string().nullish(),
  attachments: z.array(FileAttachmentSchema).nullish(),
  reactionsCount: z.record(z.string(), z.number()).nullish(),
  isThreadRoot: z.boolean().nullish(),
  threadRepliesCount: z.number().nullish(),
  repliedMessageId: z.string().nullish(),
  threadId: z.string().nullish(),
  forwardedMessageId: z.string().nullish(),
  senderId: z.string(),
  chatRoomId: z.string(),
  sender: ChatMemberSchema.nullish(),
  isEncrypted: z.boolean().nullish(),
  createdAt: z.string(),
  updatedAt: z.string().nullish(),
  deletedAt: z.string().nullish(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

/**
 * Internal messager mutation/sync event rows stored alongside regular messages.
 * Filtered out in read-only public previews (mirrors Solian's ChatViewState).
 */
export const INTERNAL_CHAT_MESSAGE_TYPES = new Set([
  "messages.update",
  "messages.sync.file",
  "messages.sync.finalize",
  "messages.sync.links",
  "messages.delete",
  "messages.read",
  "messages.placeholder",
]);
