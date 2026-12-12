<template>
  <NuxtLayout name="app">
    <div class="page-measure min-w-0">
      <!-- Top breadcrumb / back bar -->
      <div class="mb-5 flex items-center gap-3">
        <NuxtLink
          :to="`/realms/${realmSlug}`"
          class="btn btn-quiet btn-xs gap-1.5"
        >
          <IconArrowLeft class="size-3.5" aria-hidden="true" />
          <span>{{ realm?.name || `@${realmSlug}` }}</span>
        </NuxtLink>
        <span class="mono-id">/</span>
        <span class="truncate text-[13px] font-semibold text-base-content">
          {{ room?.name || `#${roomParam}` }}
        </span>
      </div>

      <!-- Loading -->
      <ConsolePanel v-if="isLoading" flush>
        <LoadingSkeleton variant="rows" :rows="6" />
      </ConsolePanel>

      <!-- Not found -->
      <div
        v-else-if="notFound"
        class="plate flex flex-col items-center gap-3 px-6 py-16 text-center"
      >
        <div class="grid size-11 place-items-center rounded-chip bg-base-200/70">
          <IconMessageSquare class="size-5 text-faint" aria-hidden="true" />
        </div>
        <h1 class="text-[15px] font-bold text-base-content">
          {{ t("realms.chatNotFound") }}
        </h1>
        <p class="voice max-w-sm text-[13px]">
          {{ t("realms.chatNotFoundDesc") }}
        </p>
        <NuxtLink :to="`/realms/${realmSlug}`" class="btn btn-primary btn-xs mt-1">
          {{ t("realms.backToRealm") }}
        </NuxtLink>
      </div>

      <!-- Error -->
      <div
        v-else-if="error"
        class="plate flex flex-col items-center gap-3 px-6 py-14 text-center"
      >
        <IconAlertCircle class="size-5 text-error" aria-hidden="true" />
        <p class="text-[13.5px] text-dim">{{ error }}</p>
      </div>

      <!-- Preview -->
      <RealmChatPreview
        v-else-if="room"
        :room="room"
        :realm-slug="realmSlug"
      />
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { Realm } from "~/types/realm";
import type { ChatRoom } from "~/types/chat";
import {
  fetchRealm,
  fetchPublicChatRoomBySlug,
  fetchChatRoom,
  ApiError,
} from "~/utils/api";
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
const room = ref<ChatRoom | null>(null);
const isLoading = ref(true);
const notFound = ref(false);
const error = ref<string | null>(null);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

useHead({
  title: computed(() =>
    room.value?.name
      ? `${room.value.name} — ${realm.value?.name || realmSlug.value}`
      : t("realms.publicChat"),
  ),
});

async function loadRoom() {
  isLoading.value = true;
  notFound.value = false;
  error.value = null;

  try {
    const [realmData, roomData] = await Promise.all([
      fetchRealm(realmSlug.value).catch(() => null),
      UUID_RE.test(roomParam.value)
        ? fetchChatRoom(roomParam.value)
        : fetchPublicChatRoomBySlug(realmSlug.value, roomParam.value),
    ]);

    realm.value = realmData;
    if (!roomData) {
      notFound.value = true;
      return;
    }
    room.value = roomData;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
      notFound.value = true;
    } else {
      error.value = err instanceof Error ? err.message : t("realms.chatLoadError");
    }
  } finally {
    isLoading.value = false;
  }
}

onMounted(loadRoom);
watch([realmSlug, roomParam], loadRoom);
</script>
