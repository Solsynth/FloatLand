<template>
  <div class="plate overflow-hidden">
    <!-- Status Event -->
    <template v-if="item.eventType === 0 && item.status">
      <div class="flex items-center gap-3 px-4 py-3.5">
        <div class="relative shrink-0">
          <div
            class="flex size-9 items-center justify-center rounded-full"
            :class="statusBgClass"
          >
            <component :is="statusIcon" class="size-4" :class="statusIconClass" />
          </div>
          <span
            class="absolute bottom-0 right-0 size-2.5 rounded-full ring-2 ring-raised"
            :class="item.status.isOnline ? 'bg-success' : 'bg-base-300'"
          />
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span v-if="item.status.symbol" class="text-base leading-none">{{ item.status.symbol }}</span>
            <span class="truncate text-sm font-medium text-base-content">
              {{ item.status.label || "Status change" }}
            </span>
          </div>
          <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-2xs text-faint">
            <span>{{ formatRelativeTime(item.createdAt) }}</span>
            <span>·</span>
            <span>{{ formatDateTime(item.createdAt) }}</span>
            <span
              v-if="item.status.appIdentifier"
              class="rounded-chip bg-base-100 px-1.5 py-0.5 text-[10.5px] text-dim"
            >
              {{ item.status.appIdentifier }}
            </span>
            <span v-if="duration" class="inline-flex items-center gap-0.5">
              <IconClock class="size-3" />
              {{ formatDuration(duration) }}
            </span>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1.5">
          <span v-if="item.status.isAutomated" class="chip !bg-base-100 !px-2 !py-0.5 !text-[11px]">
            <IconBot class="size-3" />
            Bot
          </span>
          <span v-if="duplicateCount && duplicateCount > 1" class="chip chip-active !px-2 !py-0.5 !text-[11px]">
            ×{{ duplicateCount }}
          </span>
        </div>
      </div>
    </template>

    <!-- Activity Event -->
    <template v-else-if="item.eventType === 1 && item.activity">
      <!-- Steam Background Image -->
      <div v-if="isSteam && item.activity.meta?.gameId" class="relative h-28 bg-[#1B2838]">
        <img
          :src="`https://cdn.cloudflare.steamstatic.com/steam/apps/${item.activity.meta.gameId}/library_hero.jpg`"
          class="size-full object-cover"
          alt=""
          @load="steamBgLoaded = true"
          @error="steamBgError = true"
        />
        <div v-if="!steamBgLoaded && !steamBgError" class="absolute inset-0 flex items-center justify-center">
          <div class="size-5 animate-spin rounded-full border-2 border-white/30 border-t-white/70" />
        </div>
        <div v-if="steamBgError" class="absolute inset-0 flex items-center justify-center">
          <IconGamepad class="size-7 text-white/70" />
        </div>
      </div>
      <div class="flex items-start gap-3 px-4 py-3.5">
        <div class="relative shrink-0">
          <div
            class="flex size-9 items-center justify-center rounded-full"
            :class="activityBgClass"
          >
            <component :is="activityIcon" class="size-4" :class="activityIconClass" />
          </div>
          <span
            v-if="isSpotify"
            class="absolute bottom-0 right-0 flex size-3.5 items-center justify-center rounded-full bg-success ring-2 ring-raised"
          >
            <IconMusic class="size-2 text-white" />
          </span>
          <span
            v-if="isSteam"
            class="absolute bottom-0 right-0 flex size-3.5 items-center justify-center rounded-full bg-[#1B2838] ring-2 ring-raised"
          >
            <IconGamepad class="size-2 text-white" />
          </span>
        </div>
        <img
          v-if="activityImageUrl && !isSteam"
          :src="activityImageUrl"
          class="size-11 shrink-0 rounded-chip object-cover"
          alt=""
        />
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <p class="truncate text-sm font-medium text-base-content">
              {{ item.activity.title || "Unknown" }}
            </p>
            <a
              v-if="item.activity.titleUrl"
              :href="item.activity.titleUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="shrink-0 text-faint transition-colors hover:text-base-content"
            >
              <IconExternalLink class="size-3.5" />
            </a>
          </div>
          <div v-if="item.activity.subtitle" class="mt-0.5 flex items-center gap-1">
            <p class="truncate text-xs text-dim">
              {{ item.activity.subtitle }}
            </p>
            <a
              v-if="item.activity.subtitleUrl"
              :href="item.activity.subtitleUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="shrink-0 text-faint transition-colors hover:text-base-content"
            >
              <IconExternalLink class="size-3" />
            </a>
          </div>
          <p
            v-if="item.activity.caption"
            class="mt-0.5 truncate text-xs italic text-faint"
          >
            {{ item.activity.caption }}
          </p>
          <p class="mt-1 text-2xs text-faint">
            {{ formatRelativeTime(item.createdAt) }} · {{ formatDateTime(item.createdAt) }}
          </p>
          <p v-if="duration" class="mt-1 inline-flex items-center gap-0.5 text-2xs text-faint">
            <IconClock class="size-3" />
            {{ formatDuration(duration) }}
          </p>
        </div>
        <div class="flex shrink-0 flex-col items-end gap-1">
          <span class="chip !bg-base-100 !px-2 !py-0.5 !text-[11px]">
            {{ activityTypeLabel }}
          </span>
          <span v-if="duplicateCount && duplicateCount > 1 && !isSpotify" class="chip chip-active !px-2 !py-0.5 !text-[11px]">
            ×{{ duplicateCount }}
          </span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { SnAccountTimelineItem } from "~/types/auth";
import {
  IconCircle,
  IconMoon,
  IconEyeOff,
  IconPlay,
  IconMusic,
  IconHeart,
  IconMoreHorizontal,
  IconBot,
  IconClock,
  IconExternalLink,
  IconGamepad,
  IconCode,
  IconGlobe,
  IconPalette,
  IconMessageCircle,
  IconCheckSquare,
  IconFileEdit,
  IconBug,
  IconUsers,
  IconRocket,
  IconBookOpen,
  IconCheckCircle,
  IconFilm,
  IconGrid,
  IconDumbbell,
} from "#components";

const props = defineProps<{
  item: SnAccountTimelineItem;
  duplicateCount?: number;
  duration?: number; // duration in milliseconds
}>();

const isSpotify = computed(() => props.item.activity?.manualId === "spotify");
const isSteam = computed(() => props.item.activity?.manualId === "steam");
const steamBgLoaded = ref(false);
const steamBgError = ref(false);

// --- Activity type → icon/color/label lookup maps (Solian pattern) ---
// Maps numeric activity types (and manualId variants) to display properties.
// FloatLand uses numeric types: 1=playing, 2=listening, 3=exercising.
// Solian uses string slugs: 'gaming', 'music', 'workout', 'fitness', etc.

const ACTIVITY_COLOR_MAP: Record<string, string> = {
  "1": "info",    // playing
  "2": "primary", // listening
  "3": "warning", // exercising
  gaming: "info",
  music: "primary",
  workout: "warning",
  fitness: "warning",
  coding: "info",
  browsing: "base-content",
  designing: "primary",
  communicating: "base-content",
  planning: "base-content",
  writing_docs: "base-content",
  code_reviewing: "info",
  debugging: "warning",
  meeting: "base-content",
  building: "info",
  reading: "base-content",
  productivity: "base-content",
  entertainment: "info",
  social: "primary",
  other: "base-content",
};

const ACTIVITY_ICON_MAP: Record<string, any> = {
  "1": IconPlay,           // playing
  "2": IconMusic,          // listening
  "3": IconDumbbell,       // exercising
  gaming: IconGamepad,
  music: IconMusic,
  workout: IconDumbbell,
  fitness: IconDumbbell,
  coding: IconCode,
  browsing: IconGlobe,
  designing: IconPalette,
  communicating: IconMessageCircle,
  planning: IconCheckSquare,
  writing_docs: IconFileEdit,
  code_reviewing: IconCode,
  debugging: IconBug,
  meeting: IconUsers,
  building: IconRocket,
  reading: IconBookOpen,
  productivity: IconCheckCircle,
  entertainment: IconFilm,
  social: IconUsers,
  other: IconGrid,
};

const ACTIVITY_LABEL_MAP: Record<string, string> = {
  "1": "Playing",
  "2": "Listening",
  "3": "Exercising",
  gaming: "Gaming",
  music: "Music",
  workout: "Workout",
  fitness: "Fitness",
  coding: "Coding",
  browsing: "Browsing",
  designing: "Designing",
  communicating: "Communicating",
  planning: "Planning",
  writing_docs: "Writing Docs",
  code_reviewing: "Code Reviewing",
  debugging: "Debugging",
  meeting: "Meeting",
  building: "Building",
  reading: "Reading",
  productivity: "Productivity",
  entertainment: "Entertainment",
  social: "Social",
  other: "Activity",
};

function resolveActivityColor(type: number | undefined): string {
  return ACTIVITY_COLOR_MAP[String(type)] ?? "base-content";
}

function resolveActivityIcon(type: number | undefined) {
  return ACTIVITY_ICON_MAP[String(type)] ?? IconMoreHorizontal;
}

function resolveActivityTypeLabel(type: number | undefined): string {
  return ACTIVITY_LABEL_MAP[String(type)] ?? "Activity";
}

// --- Status icon/bg resolution ---

const statusIcon = computed(() => {
  if (!props.item.status) return IconCircle;
  switch (props.item.status.type) {
    case 1: return IconMoon; // busy
    case 2: return IconCircle; // do not disturb
    case 3: return IconEyeOff; // invisible
    default: return IconCircle;
  }
});

const statusBgClass = computed(() => {
  if (!props.item.status) return "bg-base-200";
  switch (props.item.status.type) {
    case 1: return "bg-error/15"; // busy
    case 2: return "bg-warning/15"; // dnd
    case 3: return "bg-base-300/50"; // invisible
    default: return "bg-success/15"; // online
  }
});

const statusIconClass = computed(() => {
  if (!props.item.status) return "text-base-content/50";
  switch (props.item.status.type) {
    case 1: return "text-error";
    case 2: return "text-warning";
    case 3: return "text-base-content/50";
    default: return "text-success";
  }
});

// --- Activity computed (using lookup maps) ---

const activityIcon = computed(() => resolveActivityIcon(props.item.activity?.type));
const activityBgClass = computed(() => `bg-${resolveActivityColor(props.item.activity?.type)}/15`);
const activityIconClass = computed(() => `text-${resolveActivityColor(props.item.activity?.type)}`);
const activityTypeLabel = computed(() => resolveActivityTypeLabel(props.item.activity?.type));

const activityImageUrl = computed(() => {
  const imageUri = props.item.activity?.largeImage || props.item.activity?.smallImage;
  if (!imageUri) return null;
  return resolveImageUrl(imageUri);
});

function resolveImageUrl(imageUri: string): string {
  if (imageUri.startsWith('sha256:')) {
    const config = useRuntimeConfig();
    return `${config.public.apiBaseUrl}/passport/presence/artworks/${imageUri}`;
  }
  return imageUri;
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(ms: number): string {
  const absMs = Math.abs(ms);
  const seconds = Math.floor(absMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${seconds}s`;
}
</script>
