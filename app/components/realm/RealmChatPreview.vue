<template>
  <div class="flex flex-col overflow-hidden rounded-card bg-raised">
    <!-- Room header -->
    <div class="flex items-center gap-3 bg-base-200/75 px-4 py-3">
      <button
        v-if="showBack"
        type="button"
        class="btn btn-quiet btn-xs btn-square shrink-0"
        :aria-label="t('realms.backToChannels')"
        @click="emit('back')"
      >
        <IconArrowLeft class="size-4" aria-hidden="true" />
      </button>

      <div class="h-9 w-9 shrink-0 overflow-hidden rounded-card bg-base-300">
        <FileImage
          v-if="room.picture"
          :file="room.picture"
          :alt="roomName"
          class="h-full w-full object-cover"
        />
        <div
          v-else
          class="grid h-full w-full place-items-center bg-primary/15 text-primary"
        >
          <IconHash class="size-4" aria-hidden="true" />
        </div>
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-1.5">
          <h3 class="truncate text-[14px] font-bold text-base-content">
            {{ roomName }}
          </h3>
          <span
            v-if="room.isPublic"
            class="inline-flex items-center gap-1 rounded-chip bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium text-success"
          >
            <IconGlobe class="size-2.5" aria-hidden="true" />
            {{ t("realms.realmPublic") }}
          </span>
          <span v-if="room.slug" class="mono-id">
            #{{ room.slug }}
          </span>
        </div>
        <p v-if="room.description" class="truncate text-[12px] text-dim">
          {{ room.description }}
        </p>
      </div>

      <div class="flex shrink-0 items-center gap-1">
        <button
          type="button"
          class="btn btn-quiet btn-xs btn-square"
          :title="t('realms.refreshChat')"
          :disabled="isLoading"
          @click="loadInitial"
        >
          <IconRefreshCw
            class="size-3.5"
            :class="isLoading ? 'animate-spin' : ''"
            aria-hidden="true"
          />
        </button>
        <button
          v-if="invitePath"
          type="button"
          class="btn btn-quiet btn-xs btn-square"
          :title="t('realms.copyChatInviteLink')"
          @click="copyInviteLink"
        >
          <IconCheck v-if="inviteCopied" class="size-3.5 text-success" aria-hidden="true" />
          <IconUserPlus v-else class="size-3.5" aria-hidden="true" />
        </button>
        <button
          v-if="sharePath"
          type="button"
          class="btn btn-quiet btn-xs btn-square"
          :title="t('realms.copyChatLink')"
          @click="copyShareLink"
        >
          <IconCheck v-if="copied" class="size-3.5 text-success" aria-hidden="true" />
          <IconLink v-else class="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Messages viewport -->
    <div
      ref="scrollViewport"
      class="flex-1 overflow-y-auto px-3 py-4 sm:px-4"
      :class="compact ? 'h-[32rem]' : 'min-h-[26rem] max-h-[68vh]'"
    >
      <!-- Initial loading -->
      <div v-if="isLoading && messages.length === 0" class="py-6">
        <LoadingSkeleton variant="rows" :rows="5" />
      </div>

      <!-- Error -->
      <div
        v-else-if="error && messages.length === 0"
        class="flex flex-col items-center gap-3 py-14 text-center"
      >
        <IconAlertCircle class="size-5 text-error" aria-hidden="true" />
        <p class="max-w-sm text-[13px] text-dim">{{ error }}</p>
        <button type="button" class="btn btn-quiet btn-xs" @click="loadInitial">
          {{ t("realms.retry") }}
        </button>
      </div>

      <!-- Empty -->
      <div
        v-else-if="messages.length === 0"
        class="flex flex-col items-center gap-2 py-16 text-center"
      >
        <div class="grid size-10 place-items-center rounded-chip bg-base-200/70">
          <IconMessageSquare class="size-5 text-faint" aria-hidden="true" />
        </div>
        <p class="text-[13.5px] font-semibold text-base-content">
          {{ t("realms.chatEmptyTitle") }}
        </p>
        <p class="voice max-w-xs text-[12.5px]">
          {{ t("realms.chatEmptyDesc") }}
        </p>
      </div>

      <!-- Chronological Solian-style bubble stream -->
      <div v-else>
        <!-- Load earlier -->
        <div v-if="hasMore" class="mb-4 flex justify-center">
          <button
            type="button"
            class="btn btn-quiet btn-xs"
            :disabled="isLoadingMore"
            @click="loadEarlier"
          >
            <IconLoader v-if="isLoadingMore" class="size-3.5 animate-spin" aria-hidden="true" />
            <span>{{ t("realms.loadEarlierMessages") }}</span>
          </button>
        </div>

        <template v-for="item in displayItems" :key="item.message.id">
          <!-- Date separator -->
          <div
            v-if="item.showDateDivider"
            class="my-4 flex items-center gap-3"
          >
            <div class="h-px flex-1 bg-base-300/60" />
            <span class="mono-id text-[11px]">{{ item.dateLabel }}</span>
            <div class="h-px flex-1 bg-base-300/60" />
          </div>

          <!-- Message block (Solian MessageItemDisplayBubble geometry) -->
          <div
            :data-message-id="item.message.id"
            class="transition-colors"
            :class="[
              item.connectsAbove ? 'mt-[2px]' : 'mt-3',
              highlightedMessageId === item.message.id ? 'rounded-2xl bg-primary/10' : '',
            ]"
          >
            <!-- Sender header row (above first bubble, aligned with bubble left edge) -->
            <div
              v-if="item.isGroupStart"
              class="mb-1 flex flex-wrap items-center gap-1.5 pl-11"
            >
              <NuxtLink
                v-if="item.senderAccount && item.senderHandle"
                :to="`/@${item.senderHandle}`"
                class="inline-flex min-w-0 items-center hover:underline"
              >
                <AccountName
                  :account="item.senderAccount"
                  :text-override="item.senderName"
                  size="sm"
                  :bold="false"
                />
              </NuxtLink>
              <AccountName
                v-else-if="item.senderAccount"
                :account="item.senderAccount"
                :text-override="item.senderName"
                size="sm"
                :bold="false"
              />
              <span
                v-else
                class="truncate text-xs font-medium text-base-content"
              >
                {{ item.senderName }}
              </span>

              <span
                v-if="item.senderLabel"
                class="rounded-chip px-1.5 py-0 text-[10px] font-semibold"
                :style="getLabelStyle(item.senderLabel.color)"
              >
                {{ item.senderLabel.name }}
              </span>

              <span class="text-[11px] numeric text-faint">
                {{ formatMessageTimestamp(item.message.createdAt) }}
              </span>
            </div>

            <!-- Avatar gutter + Bubble -->
            <div class="flex items-start gap-2">
              <!-- Avatar gutter (36px = Solian _avatarRadius 18 * 2) -->
              <div class="w-9 shrink-0">
                <NuxtLink
                  v-if="item.isGroupStart && item.senderHandle"
                  :to="`/@${item.senderHandle}`"
                  class="block h-9 w-9 overflow-hidden rounded-full bg-base-300 transition-opacity hover:opacity-90"
                >
                  <FileImage
                    v-if="item.senderAvatar"
                    :file="item.senderAvatar"
                    :alt="item.senderName"
                    class="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div
                    v-else
                    class="grid h-full w-full place-items-center bg-primary/20 text-xs font-bold text-primary"
                  >
                    {{ getInitials(item.senderName) }}
                  </div>
                </NuxtLink>
                <div
                  v-else-if="item.isGroupStart"
                  class="grid h-9 w-9 place-items-center rounded-full bg-primary/20 text-xs font-bold text-primary"
                >
                  {{ getInitials(item.senderName) }}
                </div>
              </div>

              <!-- Bubble column -->
              <div class="min-w-0 flex-1">
                <div
                  class="w-fit max-w-[min(100%,42rem)] overflow-hidden"
                  :class="[
                    bubbleRadiusClass(item.connectsAbove, item.connectsBelow),
                    item.isCurrentUser
                      ? 'bg-primary/14 text-base-content'
                      : 'bg-base-200 text-base-content',
                  ]"
                >
                  <!-- Full-bleed Reply Quote Band (mirrors Solian MessageQuoteWidget) -->
                  <button
                    v-if="item.repliedMessage"
                    type="button"
                    class="block w-full bg-base-content/[0.05] px-2.5 py-1.5 text-left transition-colors hover:bg-base-content/[0.08]"
                    @click="jumpToMessage(item.repliedMessage.id)"
                  >
                    <div class="flex items-center gap-1.5 text-[11.5px] font-medium text-base-content/75">
                      <IconCornerUpLeft class="size-3.5 shrink-0" aria-hidden="true" />
                      <span class="truncate">
                        {{ t("realms.repliedTo", { name: formatQuoteSender(item.repliedMessage) }) }}
                      </span>
                    </div>
                    <p
                      v-if="item.repliedMessage.content || item.repliedMessage.isEncrypted"
                      class="mt-0.5 line-clamp-3 whitespace-pre-line text-[12.5px] leading-snug text-base-content/80"
                    >
                      {{
                        item.repliedMessage.isEncrypted
                          ? t("realms.encryptedMessage")
                          : item.repliedMessage.content
                      }}
                    </p>
                  </button>

                  <!-- Full-bleed Forward Quote Band -->
                  <button
                    v-if="item.forwardedMessage"
                    type="button"
                    class="block w-full bg-base-content/[0.05] px-2.5 py-1.5 text-left transition-colors hover:bg-base-content/[0.08]"
                    @click="jumpToMessage(item.forwardedMessage.id)"
                  >
                    <div class="flex items-center gap-1.5 text-[11.5px] font-medium text-base-content/75">
                      <IconForward class="size-3.5 shrink-0" aria-hidden="true" />
                      <span class="truncate">
                        {{ t("realms.forwardedFrom", { name: formatQuoteSender(item.forwardedMessage) }) }}
                      </span>
                    </div>
                    <p
                      v-if="item.forwardedMessage.content || item.forwardedMessage.isEncrypted"
                      class="mt-0.5 line-clamp-3 whitespace-pre-line text-[12.5px] leading-snug text-base-content/80"
                    >
                      {{
                        item.forwardedMessage.isEncrypted
                          ? t("realms.encryptedMessage")
                          : item.forwardedMessage.content
                      }}
                    </p>
                  </button>

                  <!-- Attachments inside bubble -->
                  <div
                    v-if="item.attachments.length > 0"
                    :class="
                      item.attachments.length === 1 && isImageAttachment(item.attachments[0]!) && !item.hasTextBody
                        ? ''
                        : 'flex flex-wrap gap-1.5 p-2'
                    "
                  >
                    <template v-for="att in item.attachments" :key="att.id">
                      <button
                        v-if="isImageAttachment(att)"
                        type="button"
                        class="block overflow-hidden bg-base-300/60 transition-opacity hover:opacity-90"
                        :class="
                          item.attachments.length === 1 && !item.hasTextBody
                            ? 'max-w-xs'
                            : 'max-w-[16rem] rounded-xl'
                        "
                        @click="openAttachment(att)"
                      >
                        <FileImage
                          :file="att"
                          :alt="att.name || 'attachment'"
                          class="max-h-64 w-auto object-cover"
                          loading="lazy"
                        />
                      </button>
                      <a
                        v-else
                        :href="getFileUrl(att.id) || '#'"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-2 rounded-xl bg-base-content/[0.06] px-2.5 py-1.5 text-[12.5px] text-base-content transition-colors hover:bg-base-content/[0.1]"
                      >
                        <IconFile class="size-4 shrink-0 text-faint" aria-hidden="true" />
                        <span class="max-w-[14rem] truncate">{{ att.name || att.id }}</span>
                      </a>
                    </template>
                  </div>

                  <!-- Message body (Solian padding: 10px 6px -> px-2.5 py-1.5) -->
                  <div
                    v-if="item.hasTextBody"
                    class="px-2.5 py-1.5"
                  >
                    <!-- Encrypted notice -->
                    <p
                      v-if="item.message.isEncrypted"
                      class="inline-flex items-center gap-1.5 text-[12.5px] italic text-faint"
                    >
                      <IconLock class="size-3.5" aria-hidden="true" />
                      {{ t("realms.encryptedMessage") }}
                    </p>

                    <!-- Text / markdown content -->
                    <div
                      v-else-if="item.message.content"
                      class="chat-bubble-md markdown markdown-compact break-words text-[13.5px] leading-[1.45] text-base-content"
                    >
                      <MarkdownContent :content="item.message.content" />
                    </div>

                    <span
                      v-if="item.message.editedAt && !item.message.isEncrypted"
                      class="mt-0.5 inline-block text-[10.5px] text-faint"
                    >
                      ({{ t("realms.edited") }})
                    </span>
                  </div>
                </div>

                <!-- Reactions below bubble, aligned with bubble left edge -->
                <div
                  v-if="item.reactions.length > 0"
                  class="mt-1 flex flex-wrap gap-1"
                >
                  <span
                    v-for="r in item.reactions"
                    :key="r.symbol"
                    class="inline-flex items-center gap-1 rounded-full bg-base-200 px-2 py-0.5 text-[11.5px] text-dim"
                  >
                    <span>{{ r.symbol }}</span>
                    <span class="numeric font-medium text-base-content/85">{{ r.count }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- Bottom bar: post-join guide or read-only preview bar -->
    <SolianAppGuide
      v-if="joined"
      variant="bar"
      :title="t('realms.joinedChatGuideTitle', { name: roomName })"
      :description="t('realms.joinedChatGuideDesc')"
      :app-url="appDeepLink ?? undefined"
    />
    <div
      v-else
      class="flex flex-wrap items-center justify-between gap-3 bg-base-200/75 px-4 py-3"
    >
      <div class="flex min-w-0 items-center gap-2.5">
        <IconEye class="size-4 shrink-0 text-primary" aria-hidden="true" />
        <p class="truncate text-[12.5px] text-dim">
          {{ t("realms.previewingPublicChat") }}
        </p>
      </div>

      <div class="flex shrink-0 items-center gap-2">
        <a
          v-if="appDeepLink"
          :href="appDeepLink"
          class="btn btn-quiet btn-xs gap-1.5"
        >
          <IconSmartphone class="size-3.5" aria-hidden="true" />
          <span>{{ t("realms.openApp") }}</span>
        </a>
        <template v-if="auth.isAuthenticated.value">
          <button
            v-if="room.isCommunity || room.isPublic"
            type="button"
            class="btn btn-primary btn-xs"
            :disabled="isJoining"
            @click="handleJoinChat"
          >
            <IconLoader v-if="isJoining" class="size-3.5 animate-spin" aria-hidden="true" />
            <IconUserPlus v-else class="size-3.5" aria-hidden="true" />
            {{ t("realms.joinChat") }}
          </button>
        </template>
        <a
          v-else
          :href="signInUrl(route.fullPath)"
          class="btn btn-primary btn-xs"
        >
          <IconLogIn class="size-3.5" aria-hidden="true" />
          {{ t("realms.signInToChat") }}
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ChatRoom, ChatMessage } from "~/types/chat";
import { INTERNAL_CHAT_MESSAGE_TYPES } from "~/types/chat";
import type { FileAttachment } from "~/types/post";
import {
  fetchChatMessages,
  fetchChatMessage,
  joinChatRoom,
  signInUrl,
} from "~/utils/api";
import { getFileUrl } from "~/utils/files";
import { formatTime, formatDateShort, isToday, toLocalDate } from "~/utils/datetime";
import {
  IconArrowLeft,
  IconHash,
  IconGlobe,
  IconRefreshCw,
  IconLink,
  IconCheck,
  IconAlertCircle,
  IconMessageSquare,
  IconLoader,
  IconLock,
  IconFile,
  IconEye,
  IconUserPlus,
  IconLogIn,
  IconCornerUpLeft,
  IconForward,
  IconSmartphone,
} from "#components";

const props = withDefaults(
  defineProps<{
    room: ChatRoom;
    realmSlug?: string;
    showBack?: boolean;
    compact?: boolean;
  }>(),
  {
    realmSlug: undefined,
    showBack: false,
    compact: false,
  },
);

const emit = defineEmits<{
  back: [];
}>();

const { t } = useI18n();
const route = useRoute();
const auth = useAuth();
const lightbox = useLightbox();
const toast = useAppToast();

const PAGE_SIZE = 30;
const GROUP_WINDOW_MS = 3 * 60 * 1000;

const messages = ref<ChatMessage[]>([]);
const referencedMessages = ref<Record<string, ChatMessage | null>>({});
const rawFetched = ref(0);
const total = ref(0);
const isLoading = ref(false);
const isLoadingMore = ref(false);
const error = ref<string | null>(null);
const isJoining = ref(false);
const joined = ref(false);
const copied = ref(false);
const inviteCopied = ref(false);
const highlightedMessageId = ref<string | null>(null);
const scrollViewport = ref<HTMLElement | null>(null);

const roomName = computed(() => props.room.name || props.room.slug || t("realms.publicChat"));
const hasMore = computed(() => rawFetched.value < total.value);

const sharePath = computed(() => {
  const slug = props.realmSlug || props.room.realm?.slug;
  if (!slug) return null;
  const target = props.room.slug || props.room.id;
  return `/realms/${encodeURIComponent(slug)}/chats/${encodeURIComponent(target)}`;
});

const invitePath = computed(() => (sharePath.value ? `${sharePath.value}/invite` : null));

// Wakes the Solian client and opens this room (`/chat/:id` in the app router).
const appDeepLink = computed(() =>
  props.room.id ? `solian://chat/${encodeURIComponent(props.room.id)}` : null,
);

const messagesById = computed(() => {
  const map = new Map<string, ChatMessage>();
  for (const m of messages.value) {
    map.set(m.id, m);
  }
  for (const [id, m] of Object.entries(referencedMessages.value)) {
    if (m && !map.has(id)) map.set(id, m);
  }
  return map;
});

function filterVisibleMessages(list: ChatMessage[]): ChatMessage[] {
  return list.filter(
    (m) => !m.deletedAt && !INTERNAL_CHAT_MESSAGE_TYPES.has(m.type),
  );
}

function isSameGroup(a: ChatMessage | null, b: ChatMessage | null): boolean {
  if (!a || !b) return false;
  if (a.senderId !== b.senderId) return false;
  const dateA = toLocalDate(a.createdAt);
  const dateB = toLocalDate(b.createdAt);
  if (!dateA || !dateB) return false;
  if (dateA.toDateString() !== dateB.toDateString()) return false;
  return Math.abs(dateB.getTime() - dateA.getTime()) <= GROUP_WINDOW_MS;
}

// Chronological (oldest -> newest) with Solian MessageBubbleShape grouping
const displayItems = computed(() => {
  const ordered = [...messages.value].reverse();
  const currentUserId = auth.user.value?.id ?? null;

  return ordered.map((message, index) => {
    const prev = index > 0 ? ordered[index - 1]! : null;
    const next = index < ordered.length - 1 ? ordered[index + 1]! : null;

    const currDate = toLocalDate(message.createdAt);
    const prevDate = prev ? toLocalDate(prev.createdAt) : null;

    const showDateDivider =
      !prevDate ||
      !currDate ||
      currDate.toDateString() !== prevDate.toDateString();

    const connectsAbove = !showDateDivider && isSameGroup(prev, message);
    const connectsBelow = isSameGroup(message, next);

    const sender = message.sender;
    const account = sender?.account ?? null;
    // Matches Solian MessageSenderInfo priority: chat nick > realm nick > account nick > username
    const senderName =
      sender?.nick ||
      sender?.realmNick ||
      account?.nick ||
      account?.name ||
      "Member";

    const reactions = Object.entries(message.reactionsCount ?? {})
      .filter(([, count]) => count > 0)
      .map(([symbol, count]) => ({ symbol, count }));

    const attachments = message.attachments ?? [];
    const hasTextBody = Boolean(
      message.isEncrypted || (message.content && message.content.trim().length > 0),
    );

    const repliedMessage = message.repliedMessageId
      ? messagesById.value.get(message.repliedMessageId) ?? null
      : null;
    const forwardedMessage = message.forwardedMessageId
      ? messagesById.value.get(message.forwardedMessageId) ?? null
      : null;

    return {
      message,
      showDateDivider,
      dateLabel: isToday(message.createdAt)
        ? t("realms.today")
        : formatDateShort(message.createdAt),
      isGroupStart: !connectsAbove,
      connectsAbove,
      connectsBelow,
      isCurrentUser: Boolean(currentUserId && sender?.accountId === currentUserId),
      senderName,
      senderAccount: account,
      senderHandle: account?.name ?? null,
      senderAvatar: account?.profile?.picture ?? null,
      senderLabel: sender?.realmLabel ?? null,
      attachments,
      hasTextBody,
      repliedMessage,
      forwardedMessage,
      reactions,
    };
  });
});

/**
 * Mirrors Solian's MessageBubbleShape:
 * Avatar-side (left) corners square off where consecutive bubbles meet;
 * free corners stay 16px (rounded-2xl).
 */
function bubbleRadiusClass(connectsAbove: boolean, connectsBelow: boolean): string {
  return [
    "rounded-tr-2xl rounded-br-2xl",
    connectsAbove ? "rounded-tl-none" : "rounded-tl-2xl",
    connectsBelow ? "rounded-bl-none" : "rounded-bl-2xl",
  ].join(" ");
}

function formatMessageTimestamp(iso: string): string {
  if (isToday(iso)) return formatTime(iso);
  return `${formatDateShort(iso)} ${formatTime(iso)}`;
}

function formatQuoteSender(msg: ChatMessage): string {
  const s = msg.sender;
  const account = s?.account;
  const nick = s?.nick || s?.realmNick || account?.nick || account?.name || "Member";
  if (account?.name && account.name !== nick) {
    return `${nick} (${account.name})`;
  }
  return nick;
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0]?.toUpperCase())
      .slice(0, 2)
      .join("") || "?"
  );
}

function getLabelStyle(color?: string | null) {
  if (!color) return undefined;
  return {
    backgroundColor: `${color}22`,
    color,
  };
}

function isImageAttachment(att: FileAttachment): boolean {
  const mime = att.mimeType || "";
  if (mime.startsWith("image/")) return true;
  const name = (att.name || "").toLowerCase();
  return /\.(png|jpe?g|gif|webp|avif|svg)$/.test(name);
}

function openAttachment(att: FileAttachment) {
  lightbox.open([att], 0);
}

function jumpToMessage(messageId: string) {
  const el = scrollViewport.value?.querySelector<HTMLElement>(
    `[data-message-id="${messageId}"]`,
  );
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  highlightedMessageId.value = messageId;
  setTimeout(() => {
    if (highlightedMessageId.value === messageId) {
      highlightedMessageId.value = null;
    }
  }, 1500);
}

/** Lazily resolve any replied/forwarded message not present in the loaded page. */
async function resolveMissingQuotes(list: ChatMessage[]) {
  const loadedIds = new Set(messages.value.map((m) => m.id));
  const missingIds = new Set<string>();
  for (const m of list) {
    for (const refId of [m.repliedMessageId, m.forwardedMessageId]) {
      if (refId && !loadedIds.has(refId) && !(refId in referencedMessages.value)) {
        missingIds.add(refId);
      }
    }
  }
  if (missingIds.size === 0) return;

  const entries = await Promise.all(
    [...missingIds].slice(0, 12).map(async (id) => {
      const found = await fetchChatMessage(props.room.id, id);
      return [id, found] as const;
    }),
  );
  const next = { ...referencedMessages.value };
  for (const [id, msg] of entries) {
    next[id] = msg;
  }
  referencedMessages.value = next;
}

async function scrollToBottom() {
  await nextTick();
  if (scrollViewport.value) {
    scrollViewport.value.scrollTop = scrollViewport.value.scrollHeight;
  }
}

async function loadInitial() {
  isLoading.value = true;
  error.value = null;
  try {
    const res = await fetchChatMessages(props.room.id, PAGE_SIZE, 0);
    const visible = filterVisibleMessages(res.messages);
    messages.value = visible;
    rawFetched.value = res.messages.length;
    total.value = res.total;
    await scrollToBottom();
    void resolveMissingQuotes(visible);
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("realms.chatLoadError");
  } finally {
    isLoading.value = false;
  }
}

async function loadEarlier() {
  if (!hasMore.value || isLoadingMore.value) return;
  isLoadingMore.value = true;
  const el = scrollViewport.value;
  const prevHeight = el?.scrollHeight ?? 0;
  try {
    const res = await fetchChatMessages(props.room.id, PAGE_SIZE, rawFetched.value);
    const existingIds = new Set(messages.value.map((m) => m.id));
    const fresh = filterVisibleMessages(res.messages).filter(
      (m) => !existingIds.has(m.id),
    );
    messages.value = [...messages.value, ...fresh];
    rawFetched.value += res.messages.length;
    total.value = res.total;
    await nextTick();
    if (el) {
      el.scrollTop = el.scrollHeight - prevHeight;
    }
    void resolveMissingQuotes(fresh);
  } catch (err) {
    toast.error(err instanceof Error ? err.message : t("realms.chatLoadError"));
  } finally {
    isLoadingMore.value = false;
  }
}

async function handleJoinChat() {
  if (isJoining.value || joined.value) return;
  isJoining.value = true;
  try {
    await joinChatRoom(props.room.id);
    joined.value = true;
    toast.success(t("realms.joinedChat"));
  } catch (err) {
    toast.error(err instanceof Error ? err.message : t("realms.chatJoinError"));
  } finally {
    isJoining.value = false;
  }
}

function copyShareLink() {
  if (!sharePath.value || !import.meta.client) return;
  navigator.clipboard.writeText(`${window.location.origin}${sharePath.value}`);
  copied.value = true;
  setTimeout(() => (copied.value = false), 2000);
}

function copyInviteLink() {
  if (!invitePath.value || !import.meta.client) return;
  navigator.clipboard.writeText(`${window.location.origin}${invitePath.value}`);
  inviteCopied.value = true;
  setTimeout(() => (inviteCopied.value = false), 2000);
}

watch(
  () => props.room.id,
  () => {
    joined.value = false;
    referencedMessages.value = {};
    loadInitial();
  },
  { immediate: true },
);
</script>

<style scoped>
/* Keep single-line and multi-line markdown tight inside chat bubbles (matches Solian) */
.chat-bubble-md :deep(p) {
  margin-top: 0;
  margin-bottom: 0;
}
.chat-bubble-md :deep(p + p) {
  margin-top: 0.375rem;
}
</style>
