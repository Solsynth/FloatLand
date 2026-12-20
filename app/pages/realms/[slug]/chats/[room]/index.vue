<template>
  <RealmShell
    :realm="realm"
    :member-count="memberCount"
    :is-member="isMember"
    :membership="membership"
    :is-joining="isJoining"
    active-tab="chats"
    compact-header
    :not-found="realmNotFound"
    :error="realmError"
    @join="handleJoinRealm"
  >
    <template #header-extra>
      <div class="flex min-w-0 items-center gap-2 text-[12.5px]">
        <NuxtLink
          :to="`/realms/${realmSlug}?tab=chats`"
          class="btn btn-quiet btn-xs gap-1"
        >
          <IconArrowLeft class="size-3.5" aria-hidden="true" />
          <span>{{ t("realms.channels") }}</span>
        </NuxtLink>
        <span class="mono-id">/</span>
        <span class="truncate font-semibold text-base-content">
          {{ room?.name || `#${roomParam}` }}
        </span>
      </div>
    </template>

    <!-- Loading -->
    <ConsolePanel v-if="isLoadingRoom" flush>
      <LoadingSkeleton variant="rows" :rows="6" />
    </ConsolePanel>

    <!-- Chat not found -->
    <div
      v-else-if="roomNotFound"
      class="plate flex flex-col items-center gap-3 px-6 py-16 text-center"
    >
      <div class="grid size-11 place-items-center rounded-chip bg-base-200/70">
        <IconMessageSquare class="size-5 text-faint" aria-hidden="true" />
      </div>
      <h2 class="text-[15px] font-bold text-base-content">
        {{ t("realms.chatNotFound") }}
      </h2>
      <p class="voice max-w-sm text-[13px]">
        {{ t("realms.chatNotFoundDesc") }}
      </p>
      <NuxtLink :to="`/realms/${realmSlug}?tab=chats`" class="btn btn-primary btn-xs mt-1">
        {{ t("realms.backToChannels") }}
      </NuxtLink>
    </div>

    <!-- Chat error -->
    <div
      v-else-if="roomError"
      class="plate flex flex-col items-center gap-3 px-6 py-14 text-center"
    >
      <IconAlertCircle class="size-5 text-error" aria-hidden="true" />
      <p class="text-[13.5px] text-dim">{{ roomError }}</p>
    </div>

    <!-- Chat preview -->
    <RealmChatPreview
      v-else-if="room"
      :room="room"
      :realm-slug="realmSlug"
    />
  </RealmShell>
</template>

<script setup lang="ts">
import type { Realm } from "~/types/realm";
import type { ChatRoom } from "~/types/chat";
import {
  fetchRealm,
  fetchRealmMembers,
  fetchPublicChatRoomBySlug,
  fetchChatRoom,
  ApiError,
} from "~/utils/api";
import { getFileUrl } from "~/utils/files";
import {
  IconArrowLeft,
  IconMessageSquare,
  IconAlertCircle,
} from "#components";

const { t } = useI18n();
const route = useRoute();

const realmSlug = computed(() => route.params.slug as string);
const roomParam = computed(() => route.params.room as string);

const realm = ref<Realm | null>(null);
const memberCount = ref(0);
const realmNotFound = ref(false);
const realmError = ref<string | null>(null);

const room = ref<ChatRoom | null>(null);
const isLoadingRoom = ref(true);
const roomNotFound = ref(false);
const roomError = ref<string | null>(null);

const {
  membership,
  isMember,
  isJoining,
  refresh: refreshMembership,
  join: joinRealmAction,
} = useRealmMembership(realmSlug);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const pageTitle = computed(() =>
  room.value?.name
    ? `${room.value.name} — ${realm.value?.name || realmSlug.value}`
    : t("realms.publicChat"),
);

const pageDescription = computed(
  () =>
    room.value?.description ||
    realm.value?.description ||
    t("realms.seoDescription"),
);

defineOgImage("UniOgImage", {
  title: pageTitle,
  description: pageDescription,
  iconImage: computed(() => {
    const pic = room.value?.picture || realm.value?.picture;
    return pic ? getFileUrl(pic.id) ?? undefined : undefined;
  }),
});

useHead({
  title: pageTitle,
  meta: [
    { name: "description", content: pageDescription },
    {
      property: "og:title",
      content: computed(() => `${pageTitle.value} • Solar Network`),
    },
    { property: "og:description", content: pageDescription },
  ],
});

async function handleJoinRealm() {
  if (!realm.value) return;
  try {
    const joined = await joinRealmAction(realm.value);
    if (joined) memberCount.value += 1;
  } catch {
    // Error toast is already surfaced by useRealmMembership
  }
}

async function loadPage() {
  isLoadingRoom.value = true;
  roomNotFound.value = false;
  roomError.value = null;
  realmNotFound.value = false;
  realmError.value = null;

  try {
    const [realmRes, membersRes, roomRes] = await Promise.allSettled([
      fetchRealm(realmSlug.value),
      fetchRealmMembers(realmSlug.value, 1, 0),
      UUID_RE.test(roomParam.value)
        ? fetchChatRoom(roomParam.value)
        : fetchPublicChatRoomBySlug(realmSlug.value, roomParam.value),
    ]);

    if (realmRes.status === "fulfilled") {
      realm.value = realmRes.value;
    } else {
      const err = realmRes.reason;
      if (err instanceof ApiError && err.status === 404) {
        realmNotFound.value = true;
        return;
      }
      realmError.value =
        err instanceof Error ? err.message : t("realms.failedToLoad");
      return;
    }

    if (membersRes.status === "fulfilled") {
      memberCount.value = membersRes.value.total;
    }

    if (roomRes.status === "fulfilled") {
      if (!roomRes.value) {
        roomNotFound.value = true;
      } else {
        room.value = roomRes.value;
      }
    } else {
      const err = roomRes.reason;
      if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
        roomNotFound.value = true;
      } else {
        roomError.value =
          err instanceof Error ? err.message : t("realms.chatLoadError");
      }
    }

    await refreshMembership();
  } finally {
    isLoadingRoom.value = false;
  }
}

onMounted(loadPage);
watch([realmSlug, roomParam], loadPage);
</script>
