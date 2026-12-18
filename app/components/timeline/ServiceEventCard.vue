<template>
  <article :class="rootClass">
    <div :class="bodyClass">
      <div class="flex items-start gap-3">
        <!--
          The actor's avatar carries the event badge, so the row reads as a
          person doing something rather than as an anonymous system log. When
          the actor cannot be resolved the badge stands alone; no empty name
          and no lone separator.
        -->
        <div class="relative shrink-0">
          <NuxtLink
            v-if="account"
            :to="`/accounts/${account.name}`"
            class="avatar block"
            @click.stop
          >
            <div class="h-10 w-10 rounded-full overflow-hidden">
              <FileImage
                v-if="accountAvatar"
                :file="accountAvatar"
                :alt="actorName"
                class="h-full w-full rounded-full object-cover"
              />
              <div
                v-else
                class="flex h-full w-full items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-content"
              >
                {{ actorInitials }}
              </div>
            </div>
          </NuxtLink>
          <div
            v-else
            class="flex h-10 w-10 items-center justify-center rounded-full"
            :class="accent.bg"
          >
            <component :is="accent.icon" class="h-4 w-4" :class="accent.text" />
          </div>

          <span
            class="absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-full ring-2 ring-raised"
            :class="accent.badge"
          >
            <component :is="accent.icon" class="h-2.5 w-2.5 text-white" />
          </span>
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex min-w-0 items-baseline gap-1.5 text-xs">
            <span
              v-if="actorStatus === 'loading'"
              class="truncate font-semibold text-faint"
            >
              …
            </span>
            <NuxtLink
              v-else-if="account"
              :to="`/accounts/${account.name}`"
              class="truncate font-semibold text-base-content hover:underline"
              @click.stop
            >
              {{ actorName }}
            </NuxtLink>
            <span v-else class="truncate font-semibold text-dim">
              {{ t("account.timelineEvent.formerMember") }}
            </span>
            <span class="shrink-0 text-faint" aria-hidden="true">·</span>
            <time class="shrink-0 text-2xs text-faint" :datetime="createdAt">
              {{ formatRelativeTime(createdAt) }}
            </time>
          </div>

          <div class="mt-0.5 flex flex-wrap items-center gap-1.5">
            <span class="text-[13px] text-dim">{{ eventLabel }}</span>
            <span
              v-if="statusLabel && !work"
              class="rounded-chip px-2 py-0.5 text-[11px] font-semibold"
              :class="statusClass"
            >
              {{ statusLabel }}
            </span>
          </div>

          <!--
            Work and realm events point at a real object. The payload already
            carries enough of it to render the card, so the feed stays light:
            no extra request for every work status in the timeline.
          -->
          <NuxtLink
            v-if="work && workLink"
            :to="workLink"
            class="mt-2.5 block rounded-card bg-base-100/60 p-3 transition-colors hover:bg-base-100/80"
            @click.stop
          >
            <div class="flex gap-3">
              <div
                class="flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-base-200"
                :class="workDomain === 'music' ? 'h-13 w-13' : 'h-19 w-13'"
              >
                <img
                  v-if="workCover"
                  :src="workCover"
                  :alt="workTitle"
                  class="h-full w-full object-cover"
                  loading="lazy"
                />
                <component
                  :is="workIcon"
                  v-else
                  class="h-5 w-5 text-base-content/50"
                />
              </div>

              <div class="min-w-0 flex-1">
                <div class="line-clamp-2 text-sm font-semibold leading-snug">
                  {{ workTitle }}
                </div>
                <div
                  v-if="workMeta"
                  class="mt-0.5 flex items-center gap-1 truncate text-xs text-dim"
                >
                  <component :is="workIcon" class="size-3 shrink-0" />
                  <span class="truncate">{{ workMeta }}</span>
                </div>
                <div
                  v-if="rating !== null || statusLabel"
                  class="mt-1.5 flex flex-wrap items-center gap-1.5"
                >
                  <span
                    v-if="rating !== null"
                    class="inline-flex items-center gap-1 rounded-chip bg-warning/15 px-2 py-0.5 text-[11px] font-semibold text-warning"
                  >
                    <IconStar class="size-3 fill-current" />
                    {{ rating }}/10
                  </span>
                  <span
                    v-if="statusLabel"
                    class="rounded-chip px-2 py-0.5 text-[11px] font-semibold"
                    :class="statusClass"
                  >
                    {{ statusLabel }}
                  </span>
                </div>
              </div>

              <IconChevronRight class="mt-0.5 size-4 shrink-0 text-faint" />
            </div>

            <p
              v-if="reviewBody"
              class="mt-2 line-clamp-3 text-[13px] leading-relaxed text-base-content/80"
            >
              {{ reviewBody }}
            </p>
          </NuxtLink>

          <NuxtLink
            v-else-if="realmSlug"
            :to="`/realms/${realmSlug}`"
            class="mt-2.5 flex items-center gap-3 rounded-card bg-base-100/60 p-3 transition-colors hover:bg-base-100/80"
            @click.stop
          >
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"
            >
              <IconUsers class="h-5 w-5" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="truncate text-sm font-semibold">
                {{ realmName }}
              </div>
              <div class="truncate text-xs text-dim">@{{ realmSlug }}</div>
            </div>
            <IconChevronRight class="size-4 shrink-0 text-faint" />
          </NuxtLink>

        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { SnTimelineEvent } from "~/types/post";
import type { SnAccount } from "~/types/auth";
import {
  IconAudioLines,
  IconBadgeCheck,
  IconBookmark,
  IconBookOpen,
  IconChevronRight,
  IconCircleCheck,
  IconCircleX,
  IconClock,
  IconDisc,
  IconFilm,
  IconGamepad2,
  IconHeart,
  IconHeartOff,
  IconMusic,
  IconPause,
  IconPlay,
  IconSparkles,
  IconStar,
  IconStarOff,
  IconTv,
  IconUserRoundPen,
  IconUsers,
} from "#components";
import { fetchAccount } from "~/utils/api";

const props = withDefaults(
  defineProps<{
    event: SnTimelineEvent;
    variant?: "feed" | "card";
  }>(),
  { variant: "feed" },
);

const { t } = useI18n();

const isFeed = computed(() => props.variant === "feed");
const rootClass = computed(() =>
  isFeed.value ? "feed-post" : "plate overflow-hidden",
);
const bodyClass = computed(() =>
  isFeed.value ? "px-4 py-4 sm:px-5" : "p-5",
);

function readString(
  source: Record<string, unknown> | null | undefined,
  keys: string[],
): string | null {
  if (!source) return null;
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim() !== "") return value.trim();
  }
  return null;
}

function readNumber(
  source: Record<string, unknown> | null | undefined,
  keys: string[],
): number | null {
  if (!source) return null;
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return Math.trunc(value);
    }
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number.parseInt(value, 10);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return null;
}

/**
 * Timeline payloads are camel-cased by the API transport. The snake_case keys
 * stay readable here because older cached events and Solian itself still emit
 * them; reading only one spelling is what turned every service event into an
 * empty "Activity" row.
 */
const data = computed<Record<string, unknown>>(() => {
  const raw = props.event.data;
  if (raw == null || typeof raw !== "object") return {};
  return raw as Record<string, unknown>;
});

const eventType = computed(
  () => readString(data.value, ["eventType", "event_type"]) ?? "",
);
const accountId = computed(
  () => readString(data.value, ["accountId", "account_id"]) ?? "",
);

const payload = computed<Record<string, unknown>>(() => {
  const raw = data.value.payload;
  if (raw == null || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as Record<string, unknown>;
});

const createdAt = computed(() => props.event.createdAt);

// ── actor ────────────────────────────────────────────────────────────────

const account = ref<SnAccount | null>(null);
const actorStatus = ref<"loading" | "ready" | "missing">("loading");

watch(
  accountId,
  async (id) => {
    account.value = null;
    if (!id) {
      actorStatus.value = "missing";
      return;
    }
    actorStatus.value = "loading";
    try {
      const resolved = await fetchAccount(id);
      account.value = resolved;
      actorStatus.value = "ready";
    } catch {
      account.value = null;
      actorStatus.value = "missing";
    }
  },
  { immediate: true },
);

const actorName = computed(
  () => account.value?.nick || account.value?.name || t("account.timelineEvent.formerMember"),
);
const accountAvatar = computed(() => account.value?.profile?.picture ?? null);
const actorInitials = computed(() => {
  const name = account.value?.name || "?";
  return name.slice(0, 2).toUpperCase();
});

// ── work / realm detail ──────────────────────────────────────────────────

const workTitle = computed(
  () => readString(payload.value, ["workTitle", "work_title"]) ?? "",
);
const workSubtitle = computed(
  () =>
    readString(payload.value, ["workSubtitle", "work_subtitle"]) ??
    readString(payload.value, ["workProvider", "work_provider"]) ??
    "",
);
const workDomain = computed(
  () => readString(payload.value, ["workDomain", "work_domain"]) ?? "",
);
const reviewBody = computed(
  () => readString(payload.value, ["body"]) ?? "",
);
const rating = computed(() =>
  readNumber(payload.value, ["rating"]),
);
const workStatus = computed(
  () => readString(payload.value, ["status"]) ?? "",
);
const catalogId = computed(
  () => readString(payload.value, ["catalogId", "catalog_id"]) ?? "",
);
const realmSlug = computed(() =>
  readString(payload.value, ["slug"]),
);
const realmName = computed(
  () =>
    readString(payload.value, ["name"]) ??
    realmSlug.value ??
    t("account.timelineEvent.generic"),
);

const isWorkEvent = computed(
  () =>
    eventType.value === "work.reviewed" ||
    eventType.value === "work.review_deleted" ||
    eventType.value === "work.status_updated" ||
    eventType.value === "work.favorite_added" ||
    eventType.value === "work.favorite_removed",
);

const work = computed(
  () => isWorkEvent.value && (workTitle.value !== "" || catalogId.value !== ""),
);
const workLink = computed(() =>
  catalogId.value ? `/m/${catalogId.value}` : null,
);

const workCover = computed(() => {
  const single = readString(payload.value, [
    "workArtworkUrl",
    "work_artwork_url",
    "artworkUrl",
    "artwork_url",
  ]);
  if (single) return single;
  const list = payload.value.workArtworkUrls ?? payload.value.work_artwork_urls;
  if (Array.isArray(list)) {
    const first = list.find(
      (entry): entry is string => typeof entry === "string" && entry.trim() !== "",
    );
    if (first) return first.trim();
  }
  return null;
});

const workMeta = computed(() => {
  const parts = [domainLabel.value, workSubtitle.value].filter(Boolean);
  return parts.join(" · ");
});

const domainLabel = computed(() => {
  switch (workDomain.value) {
    case "music":
      return t("post.embed.domainMusic");
    case "gaming":
      return t("post.embed.domainGaming");
    case "video":
      return t("post.embed.domainVideo");
    case "anime":
      return t("post.embed.domainAnime");
    case "book":
      return t("post.embed.domainBook");
    case "custom":
      return t("post.embed.domainCustom");
    default:
      return "";
  }
});

const workIcon = computed(() => {
  switch (workDomain.value) {
    case "music":
      return IconMusic;
    case "gaming":
      return IconGamepad2;
    case "video":
      return IconFilm;
    case "anime":
      return IconTv;
    case "book":
      return IconBookOpen;
    default:
      return IconDisc;
  }
});

const statusLabel = computed(() => {
  switch (workStatus.value) {
    case "watching":
      return t("post.embed.statusWatching");
    case "plan_to_watch":
      return t("post.embed.statusPlanToWatch");
    case "completed":
      return t("post.embed.statusCompleted");
    case "on_hold":
      return t("post.embed.statusOnHold");
    case "dropped":
      return t("post.embed.statusDropped");
    default:
      return "";
  }
});

const statusClass = computed(() => {
  switch (workStatus.value) {
    case "watching":
      return "bg-primary/15 text-primary";
    case "plan_to_watch":
      return "bg-secondary/15 text-secondary";
    case "completed":
      return "bg-success/15 text-success";
    case "on_hold":
      return "bg-warning/15 text-warning";
    case "dropped":
      return "bg-error/15 text-error";
    default:
      return "bg-base-200 text-base-content/70";
  }
});

// ── event vocabulary ─────────────────────────────────────────────────────
const EVENT_LABEL_KEYS: Record<string, string> = {
  "profile.updated": "account.timelineEvent.profileUpdated",
  "realm.created": "account.timelineEvent.realmCreated",
  "realm.joined": "account.timelineEvent.realmJoined",
  "name.changed": "account.timelineEvent.nameChanged",
  "scrobble.created": "account.timelineEvent.scrobbleCreated",
  "work.reviewed": "account.timelineEvent.workReviewed",
  "work.review_deleted": "account.timelineEvent.workReviewDeleted",
  "work.status_updated": "account.timelineEvent.workStatusUpdated",
  "work.favorite_added": "account.timelineEvent.workFavoriteAdded",
  "work.favorite_removed": "account.timelineEvent.workFavoriteRemoved",
};


const eventLabel = computed(() => {
  const key = EVENT_LABEL_KEYS[eventType.value];
  return key ? t(key) : t("account.timelineEvent.generic");
});

const accent = computed<{
  icon: typeof IconSparkles;
  bg: string;
  text: string;
  badge: string;
}>(() => {
  switch (eventType.value) {
    case "profile.updated":
    case "name.changed":
      return {
        icon: eventType.value === "name.changed" ? IconBadgeCheck : IconUserRoundPen,
        bg: "bg-secondary/15",
        text: "text-secondary",
        badge: "bg-secondary",
      };
    case "scrobble.created":
      return {
        icon: IconAudioLines,
        bg: "bg-success/15",
        text: "text-success",
        badge: "bg-success",
      };
    case "realm.created":
    case "realm.joined":
      return {
        icon: IconUsers,
        bg: "bg-primary/15",
        text: "text-primary",
        badge: "bg-primary",
      };
    case "work.reviewed":
      return {
        icon: IconStar,
        bg: "bg-warning/15",
        text: "text-warning",
        badge: "bg-warning",
      };
    case "work.review_deleted":
      return {
        icon: IconStarOff,
        bg: "bg-base-200",
        text: "text-dim",
        badge: "bg-base-content/50",
      };
    case "work.favorite_added":
      return {
        icon: IconHeart,
        bg: "bg-error/15",
        text: "text-error",
        badge: "bg-error",
      };
    case "work.favorite_removed":
      return {
        icon: IconHeartOff,
        bg: "bg-base-200",
        text: "text-dim",
        badge: "bg-base-content/50",
      };
    case "work.status_updated":
      switch (workStatus.value) {
        case "watching":
          return {
            icon: IconPlay,
            bg: "bg-primary/15",
            text: "text-primary",
            badge: "bg-primary",
          };
        case "completed":
          return {
            icon: IconCircleCheck,
            bg: "bg-success/15",
            text: "text-success",
            badge: "bg-success",
          };
        case "on_hold":
          return {
            icon: IconPause,
            bg: "bg-warning/15",
            text: "text-warning",
            badge: "bg-warning",
          };
        case "dropped":
          return {
            icon: IconCircleX,
            bg: "bg-error/15",
            text: "text-error",
            badge: "bg-error",
          };
        case "plan_to_watch":
          return {
            icon: IconBookmark,
            bg: "bg-secondary/15",
            text: "text-secondary",
            badge: "bg-secondary",
          };
        default:
          return {
            icon: IconClock,
            bg: "bg-primary/15",
            text: "text-primary",
            badge: "bg-primary",
          };
      }
    default:
      return {
        icon: IconSparkles,
        bg: "bg-primary/15",
        text: "text-primary",
        badge: "bg-primary",
      };
  }
});


function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return t("time.justNow");
  if (minutes < 60) return t("time.minutesAgo", { count: minutes });
  if (hours < 24) return t("time.hoursAgo", { count: hours });
  if (days < 7) return t("time.daysAgo", { count: days });
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
</script>
