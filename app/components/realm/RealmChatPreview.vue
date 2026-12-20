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
      class="flex-1 overflow-y-auto px-4 py-4"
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

      <!-- Chronological stream -->
      <div v-else class="space-y-1">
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

        <template v-for="(item, idx) in displayItems" :key="item.message.id">
          <!-- Date separator -->
          <div
            v-if="item.showDateDivider"
            class="my-4 flex items-center gap-3"
          >
            <div class="h-px flex-1 bg-base-300/70" />
            <span class="mono-id text-[11px]">{{ item.dateLabel }}</span>
            <div class="h-px flex-1 bg-base-300/70" />
          </div>

          <!-- Message row -->
          <div
            class="group flex items-start gap-3 rounded-chip px-2 py-1 transition-colors hover:bg-base-200/45"
            :class="item.isGroupStart ? 'mt-2.5 pt-1.5' : ''"
          >
            <!-- Avatar column -->
            <div class="w-9 shrink-0">
              <NuxtLink
                v-if="item.isGroupStart && item.senderHandle"
                :to="`/@${item.senderHandle}`"
                class="block h-9 w-9 overflow-hidden rounded-full bg-base-300"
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
              <span
                v-else
                class="mono-id hidden pt-0.5 text-center text-[10px] opacity-0 transition-opacity group-hover:opacity-100 sm:block"
              >
                {{ formatTime(item.message.createdAt) }}
              </span>
            </div>

            <!-- Content column -->
            <div class="min-w-0 flex-1">
              <!-- Sender header -->
              <div
                v-if="item.isGroupStart"
                class="mb-0.5 flex flex-wrap items-baseline gap-1.5"
              >
                <NuxtLink
                  v-if="item.senderHandle"
                  :to="`/@${item.senderHandle}`"
                  class="truncate text-[13.5px] font-bold text-base-content hover:underline"
                >
                  {{ item.senderName }}
                </NuxtLink>
                <span v-else class="truncate text-[13.5px] font-bold text-base-content">
                  {{ item.senderName }}
                </span>

                <span
                  v-if="item.senderLabel"
                  class="rounded-chip px-1.5 py-0 text-[10px] font-semibold"
                  :style="getLabelStyle(item.senderLabel.color)"
                >
                  {{ item.senderLabel.name }}
                </span>

                <span
                  v-if="item.senderLevel && item.senderLevel > 0"
                  class="mono-id text-[10.5px]"
                >
                  Lv {{ item.senderLevel }}
                </span>

                <span class="mono-id text-[11px]">
                  {{ formatTime(item.message.createdAt) }}
                </span>
              </div>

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
                class="markdown markdown-compact break-words text-[13.5px] leading-relaxed text-base-content/90"
              >
                <MarkdownContent :content="item.message.content" />
              </div>

              <span
                v-if="item.message.editedAt && !item.message.isEncrypted"
                class="mono-id text-[10.5px]"
              >
                ({{ t("realms.edited") }})
              </span>

              <!-- Attachments -->
              <div
                v-if="item.message.attachments && item.message.attachments.length > 0"
                class="mt-2 flex flex-wrap gap-2"
              >
                <template v-for="att in item.message.attachments" :key="att.id">
                  <button
                    v-if="isImageAttachment(att)"
                    type="button"
                    class="block max-w-xs overflow-hidden rounded-card bg-base-200 transition-opacity hover:opacity-90"
                    @click="openAttachment(att)"
                  >
                    <FileImage
                      :file="att"
                      :alt="att.name || 'attachment'"
                      class="max-h-56 w-auto object-cover"
                      loading="lazy"
                    />
                  </button>
                  <a
                    v-else
                    :href="getFileUrl(att.id) || '#'"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 rounded-card bg-base-200 px-3 py-2 text-[12.5px] text-base-content transition-colors hover:bg-base-300"
                  >
                    <IconFile class="size-4 shrink-0 text-faint" aria-hidden="true" />
                    <span class="max-w-[14rem] truncate">{{ att.name || att.id }}</span>
                  </a>
                </template>
              </div>

              <!-- Reactions -->
              <div
                v-if="item.reactions.length > 0"
                class="mt-1.5 flex flex-wrap gap-1"
              >
                <span
                  v-for="r in item.reactions"
                  :key="r.symbol"
                  class="inline-flex items-center gap-1 rounded-chip bg-base-200/80 px-2 py-0.5 text-[11.5px] text-dim"
                >
                  <span>{{ r.symbol }}</span>
                  <span class="numeric font-medium text-base-content/80">{{ r.count }}</span>
                </span>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- Bottom read-only join bar (mirrors Solian's ChatRoomJoinBar) -->
    <div
      class="flex flex-wrap items-center justify-between gap-3 bg-base-200/75 px-4 py-3"
    >
      <div class="flex min-w-0 items-center gap-2.5">
        <IconEye class="size-4 shrink-0 text-primary" aria-hidden="true" />
        <p class="truncate text-[12.5px] text-dim">
          {{
            joined
              ? t("realms.joinedChatHint")
              : t("realms.previewingPublicChat")
          }}
        </p>
      </div>

      <div class="flex shrink-0 items-center gap-2">
        <template v-if="auth.isAuthenticated.value">
          <span
            v-if="joined"
            class="inline-flex items-center gap-1 rounded-chip bg-success/12 px-2.5 py-1 text-[12px] font-semibold text-success"
          >
            <IconCheck class="size-3.5" aria-hidden="true" />
            {{ t("realms.joinedChat") }}
          </span>
          <button
            v-else-if="room.isCommunity || room.isPublic"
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
import { fetchChatMessages, joinChatRoom, signInUrl } from "~/utils/api";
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
const messages = ref<ChatMessage[]>([]);
const rawFetched = ref(0);
const total = ref(0);
const isLoading = ref(false);
const isLoadingMore = ref(false);
const error = ref<string | null>(null);
const isJoining = ref(false);
const joined = ref(false);
const copied = ref(false);
const inviteCopied = ref(false);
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

function filterVisibleMessages(list: ChatMessage[]): ChatMessage[] {
  return list.filter(
    (m) => !m.deletedAt && !INTERNAL_CHAT_MESSAGE_TYPES.has(m.type),
  );
}

// Chronological (oldest -> newest) with sender grouping & date dividers
const displayItems = computed(() => {
  const ordered = [...messages.value].reverse();
  return ordered.map((message, index) => {
    const prev = index > 0 ? ordered[index - 1] : null;
    const currDate = toLocalDate(message.createdAt);
    const prevDate = prev ? toLocalDate(prev.createdAt) : null;

    const showDateDivider =
      !prevDate ||
      !currDate ||
      currDate.toDateString() !== prevDate.toDateString();

    const sameSender =
      !showDateDivider &&
      prev != null &&
      prev.senderId === message.senderId &&
      currDate !== null &&
      prevDate !== null &&
      Math.abs(currDate.getTime() - prevDate.getTime()) <= 3 * 60 * 1000;

    const sender = message.sender;
    const account = sender?.account;
    const senderName =
      sender?.realmNick ||
      sender?.nick ||
      account?.nick ||
      account?.name ||
      "Member";

    const reactions = Object.entries(message.reactionsCount ?? {})
      .filter(([, count]) => count > 0)
      .map(([symbol, count]) => ({ symbol, count }));

    return {
      message,
      showDateDivider,
      dateLabel: isToday(message.createdAt)
        ? t("realms.today")
        : formatDateShort(message.createdAt),
      isGroupStart: !sameSender,
      senderName,
      senderHandle: account?.name ?? null,
      senderAvatar: account?.profile?.picture ?? null,
      senderLabel: sender?.realmLabel ?? null,
      senderLevel: sender?.realmLevel ?? null,
      reactions,
    };
  });
});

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
    messages.value = filterVisibleMessages(res.messages);
    rawFetched.value = res.messages.length;
    total.value = res.total;
    await scrollToBottom();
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
    loadInitial();
  },
  { immediate: true },
);
</script>
