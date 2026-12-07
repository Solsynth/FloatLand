<template>
  <div class="overflow-hidden rounded-card bg-base-300/60" @click.stop>
    <div v-if="!livestreamId" class="p-4 text-xs text-base-content/60">
      {{ t("post.embed.livestreamUnavailable") }}
    </div>

    <div v-else-if="loading" class="flex items-center gap-2 p-4 text-xs text-base-content/60">
      <IconLoader class="h-4 w-4 animate-spin" />
      <span>{{ t("common.loading") }}</span>
    </div>

    <div v-else-if="error || !stream" class="flex items-center gap-3 p-4">
      <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-base-200 text-dim">
        <IconRadioTower class="h-5 w-5" />
      </div>
      <div class="min-w-0">
        <div class="text-sm font-semibold">{{ t("post.embed.livestream") }}</div>
        <div class="text-xs text-base-content/60">
          {{ t("post.embed.livestreamUnavailable") }}
        </div>
      </div>
    </div>

    <div v-else>
      <div v-if="thumbnailUrl" class="relative aspect-video w-full bg-base-200">
        <img
          :src="thumbnailUrl"
          :alt="stream.title || t('post.embed.livestream')"
          class="h-full w-full object-cover"
          loading="lazy"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
        <div class="absolute left-3 top-3 flex items-center gap-1.5">
          <span
            class="inline-flex items-center gap-1 rounded-chip px-2 py-0.5 text-[11px] font-semibold"
            :class="isLive ? 'bg-error text-error-content' : 'bg-base-100/85 text-dim'"
          >
            <span v-if="isLive" class="dot dot-live bg-error-content" aria-hidden="true" />
            {{ statusLabel }}
          </span>
        </div>
      </div>

      <div class="flex items-start gap-3 p-4" :class="{ 'pt-3': thumbnailUrl }">
        <div
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
          :class="isLive ? 'bg-error/15 text-error' : 'bg-primary/15 text-primary'"
        >
          <IconRadioTower class="h-5 w-5" />
        </div>

        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex items-center gap-2">
            <span class="truncate text-sm font-semibold">
              {{ stream.title || t("post.embed.livestream") }}
            </span>
            <span
              v-if="!thumbnailUrl"
              class="shrink-0 rounded-chip px-2 py-0.5 text-[11px] font-semibold"
              :class="isLive ? 'bg-error/15 text-error' : 'bg-base-200 text-dim'"
            >
              {{ statusLabel }}
            </span>
          </div>

          <div v-if="publisherName" class="truncate text-xs text-base-content/65">
            {{ publisherName }}
          </div>

          <p v-if="stream.description" class="line-clamp-2 text-xs text-base-content/70">
            {{ stream.description }}
          </p>

          <div class="flex flex-wrap items-center gap-2.5 pt-0.5 text-[11px] text-faint">
            <span v-if="isLive" class="inline-flex items-center gap-1">
              <IconEye class="size-3" />
              {{ t("post.embed.livestreamViewers", { count: stream.viewerCount }) }}
            </span>
            <span v-if="timeLabel" class="inline-flex items-center gap-1">
              <IconClock class="size-3" />
              {{ timeLabel }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LivestreamSummary } from "~/types/post";
import { fetchLivestream } from "~/utils/api";
import {
  IconClock,
  IconEye,
  IconLoader,
  IconRadioTower,
} from "#components";

const props = defineProps<{
  livestreamId?: string | null;
}>();

const { t } = useI18n();

const stream = ref<LivestreamSummary | null>(null);
const loading = ref(false);
const error = ref(false);

async function load() {
  stream.value = null;
  error.value = false;
  if (!props.livestreamId) return;
  loading.value = true;
  try {
    stream.value = await fetchLivestream(props.livestreamId);
  } catch {
    error.value = true;
  } finally {
    loading.value = false;
  }
}

onMounted(load);
watch(() => props.livestreamId, load);

const isLive = computed(() => stream.value?.status === 1);

const statusLabel = computed(() => {
  switch (stream.value?.status) {
    case 1:
      return t("post.embed.livestreamLive");
    case 2:
      return t("post.embed.livestreamEnded");
    default:
      return t("post.embed.livestreamScheduled");
  }
});

const publisherName = computed(
  () =>
    stream.value?.publisher?.nick ||
    stream.value?.publisher?.name ||
    "",
);

const timeLabel = computed(() => {
  const raw = isLive.value ? stream.value?.startedAt : stream.value?.endedAt;
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
});

/**
 * The public projection stores the thumbnail as a proxied file value. Accept
 * the two shapes a client can see without a FileImage gate — a resolved URL
 * string or a file reference with a URL — and leave anything else to the icon
 * fallback instead of rendering a broken image.
 */
const thumbnailUrl = computed(() => {
  const raw = stream.value?.thumbnail;
  if (typeof raw === "string" && /^https?:\/\//.test(raw)) return raw;
  if (raw && typeof raw === "object") {
    const maybeUrl = (raw as { url?: unknown }).url;
    if (typeof maybeUrl === "string" && maybeUrl.trim() !== "") {
      return maybeUrl.trim();
    }
  }
  return "";
});
</script>
