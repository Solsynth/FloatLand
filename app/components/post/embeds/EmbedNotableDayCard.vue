<template>
  <div class="overflow-hidden rounded-card bg-base-300/60" @click.stop>
    <div class="flex items-start gap-3 p-4">
      <div
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent"
      >
        <IconPartyPopper class="h-5 w-5" />
      </div>

      <div class="min-w-0 flex-1 space-y-1">
        <div class="truncate text-sm font-semibold">
          {{ displayName || t("post.embed.notableDay") }}
        </div>
        <div v-if="dateLabel" class="text-xs text-base-content/70">
          {{ dateLabel }}
        </div>
        <p
          v-if="displayDescription"
          class="line-clamp-2 text-xs text-base-content/65"
        >
          {{ displayDescription }}
        </p>
        <div v-if="isLoading" class="flex items-center gap-1.5 text-[11px] text-faint">
          <IconLoader class="h-3 w-3 animate-spin" />
          <span>{{ t("common.loading") }}</span>
        </div>
      </div>

      <span
        v-if="tagLabel"
        class="shrink-0 rounded-chip bg-base-200 px-2 py-0.5 text-[11px] font-semibold text-dim"
      >
        {{ tagLabel }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NotableDaySummary } from "~/types/post";
import { fetchNotableDay } from "~/utils/api";
import { IconLoader, IconPartyPopper } from "#components";

const props = defineProps<{
  notableDayId?: string | null;
  name?: string | null;
  localName?: string | null;
  date?: string | null;
  description?: string | null;
}>();

const { t } = useI18n();

const day = ref<NotableDaySummary | null>(null);
const isLoading = ref(false);

async function load() {
  day.value = null;
  if (!props.notableDayId) return;
  isLoading.value = true;
  try {
    day.value = await fetchNotableDay(props.notableDayId);
  } catch {
    day.value = null;
  } finally {
    isLoading.value = false;
  }
}

onMounted(load);
watch(() => props.notableDayId, load);

const displayName = computed(
  () =>
    day.value?.localName ||
    day.value?.name ||
    props.localName ||
    props.name ||
    "",
);

const displayDescription = computed(
  () => day.value?.description || props.description || "",
);

const dateLabel = computed(() => {
  const raw = day.value?.startDate || props.date;
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return String(raw);
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
});

const tagLabel = computed(() => {
  const tags = day.value?.tags ?? [];
  if (tags.includes(4)) return t("calendar.notableDayTag.festival");
  if (tags.includes(0)) return t("calendar.notableDayTag.holiday");
  if (tags.includes(2)) return t("calendar.notableDayTag.anniversary");
  if (tags.includes(3)) return t("calendar.notableDayTag.memorial");
  if (tags.includes(1)) return t("calendar.notableDayTag.event");
  return "";
});
</script>
