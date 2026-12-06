<template>
  <NuxtLayout name="app">
    <div class="mx-auto w-full max-w-4xl space-y-5">
      <ConsolePanel v-if="pending && !media" flush>
        <LoadingSkeleton variant="feed" :rows="2" />
      </ConsolePanel>

      <ConsolePanel v-else-if="!media" class="p-8 text-center space-y-3">
        <div class="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-base-200 text-dim">
          <IconMusic class="size-6" />
        </div>
        <h1 class="text-lg font-bold">Media not found</h1>
        <p class="text-sm text-dim">
          We couldn't resolve metadata for this share link.
        </p>
        <div class="pt-2">
          <NuxtLink to="/" class="btn btn-sm btn-ghost bg-base-200 gap-1.5">
            <IconArrowLeft class="size-4" />
            <span>Back to Home</span>
          </NuxtLink>
        </div>
      </ConsolePanel>

      <template v-else>
        <!-- Hero Media Card -->
        <article class="plate overflow-hidden">
          <div class="relative h-44 w-full overflow-hidden bg-base-200 sm:h-56">
            <FileImage
              v-if="media.banner_url"
              :src="media.banner_url"
              :alt="media.title"
              class="h-full w-full object-cover"
            />
            <div
              v-else
              class="h-full w-full bg-gradient-to-r from-primary/25 via-secondary/20 to-accent/25"
            />

            <div class="absolute right-3 top-3 flex items-center gap-1.5">
              <button
                type="button"
                class="btn btn-xs h-8 rounded-chip border border-white/15 bg-black/45 px-2.5 text-white backdrop-blur-sm hover:bg-black/65"
                :disabled="refreshing"
                aria-label="Refresh media details"
                @click="refreshAll"
              >
                <IconRefreshCw
                  class="size-3.5"
                  :class="{ 'animate-spin': refreshing }"
                />
              </button>
              <button
                type="button"
                class="btn btn-xs h-8 rounded-chip border border-white/15 bg-black/45 px-2.5 text-white backdrop-blur-sm hover:bg-black/65"
                aria-label="Share this media"
                @click="sharePage"
              >
                <IconShare2 class="size-3.5" />
              </button>
            </div>
          </div>

          <div class="p-5 sm:p-7">
            <div class="mb-6 flex flex-col gap-5 sm:-mt-20 sm:flex-row sm:items-end">
              <FileImage
                v-if="coverUrl"
                :src="coverUrl"
                :alt="media.title"
                class="h-28 w-28 shrink-0 rounded-2xl bg-base-300 object-cover shadow-lg ring-2 ring-base-100 sm:h-32 sm:w-32"
              />
              <div
                v-else
                class="grid h-28 w-28 shrink-0 place-items-center rounded-2xl bg-base-300 font-mono text-sm text-dim ring-2 ring-base-100 sm:h-32 sm:w-32"
              >
                {{ domainLabel(media.domain) }}
              </div>

              <div class="min-w-0 flex-1 pt-2">
                <span class="badge badge-primary badge-sm uppercase tracking-wider">
                  {{ domainLabel(media.domain) }}
                </span>
                <h1 class="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  {{ media.title }}
                </h1>
                <p v-if="media.subtitle" class="mt-0.5 text-base text-primary">
                  {{ media.subtitle }}
                </p>
                <p v-if="media.caption" class="text-sm text-dim">
                  {{ media.caption }}
                </p>
              </div>
            </div>

            <p
              v-if="summaryText"
              class="mb-5 whitespace-pre-line text-sm leading-relaxed text-base-content/80"
            >
              {{ summaryText }}
            </p>

            <div v-if="media.genres?.length" class="mb-5 flex flex-wrap gap-2">
              <span
                v-for="genre in media.genres"
                :key="genre"
                class="rounded-lg bg-base-200 px-2.5 py-1 text-xs text-dim"
              >
                {{ genre }}
              </span>
            </div>

            <div v-if="media.creators?.length" class="mb-5 flex flex-wrap gap-2">
              <span
                v-for="creator in media.creators"
                :key="`${creator.name}-${creator.role}`"
                class="chip !bg-base-200 !px-2.5 !py-1 text-2xs"
              >
                <span>{{ creator.name }}</span>
                <span v-if="creator.role" class="text-faint">· {{ creator.role }}</span>
              </span>
            </div>

            <div class="mb-6 grid grid-cols-2 gap-3 rounded-xl bg-base-200/70 p-4 sm:grid-cols-4">
              <div>
                <div class="font-mono text-lg font-bold tabular-nums">
                  {{ Number(media.scrobble_count || 0).toLocaleString() }}
                </div>
                <div class="text-[11px] uppercase tracking-wider text-dim">
                  Scrobbles
                </div>
              </div>

              <div v-if="media.active_listener_count > 0">
                <div class="font-mono text-lg font-bold tabular-nums text-primary">
                  {{ media.active_listener_count }}
                </div>
                <div class="text-[11px] uppercase tracking-wider text-dim">
                  Active Now
                </div>
              </div>

              <div v-if="media.release_date">
                <div class="mt-1 font-mono text-sm font-semibold">
                  {{ media.release_date }}
                </div>
                <div class="text-[11px] uppercase tracking-wider text-dim">
                  Released
                </div>
              </div>

              <div v-if="media.duration_seconds">
                <div class="mt-1 font-mono text-sm font-semibold tabular-nums">
                  {{ formatRuntime(media.duration_seconds) }}
                </div>
                <div class="text-[11px] uppercase tracking-wider text-dim">
                  Duration
                </div>
              </div>
            </div>

            <div v-if="media.external_links?.length" class="flex flex-wrap gap-2">
              <a
                v-for="link in media.external_links"
                :key="link.url"
                :href="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-sm btn-ghost rounded-xl bg-base-200 gap-1.5"
              >
                <span>{{ link.label }}</span>
                <IconExternalLink class="size-3.5 text-dim" />
              </a>
            </div>
          </div>
        </article>

        <!-- Community overview, mirroring the work page in the Solian app -->
        <section v-if="catalogId" class="plate space-y-4 p-5 sm:p-6">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 class="text-xs font-mono uppercase tracking-wider text-primary">
                Community overview
              </h2>
              <p class="mt-0.5 text-xs text-dim">
                Ratings, reviews and tracking across Solar Network.
              </p>
            </div>
            <span class="mono-id">{{ reviewTotal }} reviews</span>
          </div>

          <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div class="flex shrink-0 items-center gap-3 sm:w-44">
              <span class="font-mono text-4xl font-extrabold tabular-nums">
                {{ averageRating ?? "—" }}
              </span>
              <div>
                <div class="flex items-center gap-1 text-amber-400">
                  <IconStar class="size-4 fill-current" />
                  <span class="text-xs font-semibold">{{ ratingCount }} ratings</span>
                </div>
                <div class="mono-id mt-0.5">out of 10</div>
              </div>
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex h-16 items-end gap-1">
                <div
                  v-for="bucket in ratingDistribution"
                  :key="bucket.score"
                  class="flex h-full flex-1 flex-col justify-end"
                  :title="`${bucket.score}/10: ${bucket.count}`"
                >
                  <div
                    class="w-full rounded-sm bg-amber-400/80"
                    :style="{ height: `${ratingBarHeight(bucket.count)}%` }"
                  />
                </div>
              </div>
              <div class="mt-1 flex gap-1">
                <span
                  v-for="bucket in ratingDistribution"
                  :key="`label-${bucket.score}`"
                  class="flex-1 text-center text-[9px] text-faint"
                >
                  {{ bucket.score }}
                </span>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-dim">
            <span><strong class="text-base-content">{{ reviewTotal }}</strong> reviews</span>
            <span><strong class="text-base-content">{{ trackerCount }}</strong> trackers</span>
            <span><strong class="text-base-content">{{ scrobbleCount }}</strong> plays</span>
          </div>

          <div v-if="statusBreakdown.length" class="flex flex-wrap gap-2">
            <span
              v-for="entry in statusBreakdown"
              :key="entry.value"
              class="chip !px-2.5 !py-1 text-2xs"
              :class="entry.active"
            >
              <span class="size-1.5 rounded-full" :class="entry.dot" />
              <span>{{ entry.label }} · {{ entry.count }}</span>
            </span>
          </div>
        </section>

        <!-- Album Tracklist (when available) -->
        <section v-if="media.tracks?.length" class="plate space-y-3 p-5 sm:p-6">
          <h2 class="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-dim">
            <IconListMusic class="size-4" />
            <span>Tracklist ({{ media.tracks.length }})</span>
          </h2>
          <div class="divide-y divide-base-300/50">
            <div
              v-for="(track, idx) in media.tracks"
              :key="track.recording_mbid || `${track.disc}-${track.position}-${idx}`"
              class="flex items-center gap-3 py-2.5 text-sm"
            >
              <span class="w-6 shrink-0 text-right text-xs font-mono text-dim">
                {{ track.position ?? idx + 1 }}
              </span>
              <div class="min-w-0 flex-1">
                <div class="truncate font-medium">{{ track.title }}</div>
                <div v-if="track.artist" class="truncate text-xs text-dim">
                  {{ track.artist }}
                </div>
              </div>
              <span v-if="track.length_ms" class="shrink-0 text-xs font-mono text-dim">
                {{ formatTrackDuration(Math.round(track.length_ms / 1000)) }}
              </span>
            </div>
          </div>
        </section>

        <!-- Signed-in quick track, rate and review card -->
        <section v-if="catalogId && isAuthenticated" class="plate space-y-5 p-5 sm:p-6">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 class="text-xs font-mono uppercase tracking-wider text-primary">
                Your activity
              </h2>
              <p class="mt-0.5 text-xs text-dim">
                Track, rate and review this work without leaving the page.
              </p>
            </div>
            <span
              v-if="trackedStatusMeta"
              class="chip !px-2.5 !py-1 text-2xs"
              :class="trackedStatusMeta.active"
            >
              <span class="size-1.5 rounded-full" :class="trackedStatusMeta.dot" />
              <span>{{ trackedStatusMeta.label }}</span>
            </span>
          </div>

          <div class="space-y-2">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-dim">
              Status
            </span>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="status in workStatuses"
                :key="status.value"
                type="button"
                class="btn btn-xs h-8 rounded-chip border px-2.5 text-2xs"
                :class="statusPillClass(status.value)"
                :disabled="savingStatus !== null"
                :aria-pressed="trackedStatus === status.value"
                @click="markStatus(status.value)"
              >
                <IconLoader
                  v-if="savingStatus === status.value"
                  class="size-3 animate-spin"
                />
                <span v-else class="size-1.5 rounded-full" :class="status.dot" />
                <span>{{ status.label }}</span>
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-dim">
                Rating
              </span>
              <span
                v-if="myRating !== null"
                class="inline-flex items-center gap-1 text-xs font-bold text-amber-400"
              >
                <IconStar class="size-3.5 fill-current" />
                {{ myRating }}/10
              </span>
            </div>
            <div class="flex gap-1">
              <button
                v-for="score in 10"
                :key="score"
                type="button"
                class="h-8 flex-1 rounded-chip border font-mono text-xs transition-colors"
                :class="
                  myRating === score
                    ? 'border-amber-400/60 bg-amber-400/20 font-bold text-amber-400'
                    : 'border-transparent bg-base-200 text-dim hover:text-base-content'
                "
                :aria-pressed="myRating === score"
                :aria-label="`Rate ${score} out of 10`"
                @click="selectRating(score)"
              >
                {{ score }}
              </button>
            </div>
          </div>

          <textarea
            v-model="myBody"
            rows="3"
            placeholder="Share your thoughts..."
            class="textarea textarea-bordered w-full rounded-xl bg-base-100 text-sm"
          />

          <div
            v-if="reviewError || reviewFeedback"
            class="text-xs"
            :class="reviewError ? 'text-error' : 'text-primary'"
          >
            {{ reviewError || reviewFeedback }}
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <button
              v-if="myReview"
              type="button"
              class="btn btn-xs btn-ghost gap-1 text-error"
              :disabled="savingReview"
              @click="removeMyReview"
            >
              <IconTrash2 class="size-3.5" />
              <span>Delete review</span>
            </button>
            <span v-else class="text-2xs text-faint">
              Reviews are public and shown below.
            </span>

            <button
              type="button"
              class="btn btn-sm btn-primary rounded-xl"
              :disabled="savingReview || !hasReviewInput || !hasReviewChanges"
              @click="submitReview"
            >
              <IconLoader v-if="savingReview" class="size-3.5 animate-spin" />
              <span>{{ myReview ? 'Update review' : 'Save review' }}</span>
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2 border-t border-base-300/50 pt-4">
            <button
              type="button"
              class="btn btn-sm rounded-xl gap-1.5"
              :class="isFavourited ? 'btn-primary' : 'btn-ghost bg-base-200'"
              :disabled="savingFavourite"
              @click="toggleFavourite"
            >
              <IconLoader v-if="savingFavourite" class="size-4 animate-spin" />
              <IconHeart v-else class="size-4" :class="{ 'fill-current': isFavourited }" />
              <span>{{ isFavourited ? 'Favourited' : 'Favourite' }}</span>
            </button>

            <div v-if="collections.length" class="flex items-center gap-2">
              <select
                v-model="selectedCollection"
                class="select select-sm select-bordered rounded-xl bg-base-200"
              >
                <option value="" disabled>Add to collection...</option>
                <option v-for="col in collections" :key="col.id" :value="col.id">
                  {{ col.name }}
                </option>
              </select>
              <button
                type="button"
                class="btn btn-sm btn-ghost rounded-xl bg-base-200 gap-1"
                :disabled="!selectedCollection || savingCollection"
                @click="addToCollection"
              >
                <IconLoader v-if="savingCollection" class="size-3.5 animate-spin" />
                <IconPlus v-else class="size-3.5" />
                <span>Add</span>
              </button>
            </div>

            <span v-if="actionFeedback" class="ml-auto text-xs text-primary">
              {{ actionFeedback }}
            </span>
          </div>
        </section>

        <!-- Reviews & Ratings -->
        <section v-if="catalogId" class="plate space-y-5 p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-primary">
                <IconMessageCircle class="size-4" />
                <span>Reviews &amp; Ratings</span>
              </h2>
              <p class="mt-0.5 text-xs text-dim">
                {{ reviewTotal }} {{ reviewTotal === 1 ? "review" : "reviews" }}
                <span v-if="averageRating !== null">
                  · Average
                  <strong class="font-mono text-base-content">{{ averageRating }}/10</strong>
                </span>
              </p>
            </div>
            <span v-if="!isAuthenticated" class="text-xs text-faint">
              Sign in to rate &amp; review
            </span>
          </div>

          <div v-if="reviewsPending && !reviews.length" class="space-y-3">
            <div class="h-16 animate-pulse rounded-xl bg-base-200/70" />
            <div class="h-16 animate-pulse rounded-xl bg-base-200/70" />
          </div>

          <div v-else-if="reviews.length" class="divide-y divide-base-300/50">
            <article
              v-for="rev in reviews"
              :key="rev.id"
              class="space-y-2 py-3 first:pt-0 last:pb-0"
            >
              <div class="flex items-center gap-2.5">
                <UserAvatar
                  :picture-id="reviewAuthor(rev.account_id)?.profile?.picture?.id"
                  :name="authorLabel(rev.account_id)"
                  size="md"
                />

                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <NuxtLink
                      v-if="reviewAuthor(rev.account_id)"
                      :to="authorLink(rev.account_id)"
                      class="truncate text-sm font-semibold hover:text-primary"
                    >
                      {{ authorLabel(rev.account_id) }}
                    </NuxtLink>
                    <span v-else class="truncate text-sm font-semibold">
                      {{ authorLabel(rev.account_id) }}
                    </span>
                    <span
                      v-if="isMyReview(rev)"
                      class="rounded-chip bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary"
                    >
                      You
                    </span>
                  </div>
                  <span class="text-[11px] text-faint">
                    {{ formatReviewDate(rev.updated_at || rev.created_at) }}
                  </span>
                </div>

                <span
                  v-if="rev.rating"
                  class="inline-flex shrink-0 items-center gap-1 rounded-chip bg-amber-400/15 px-2 py-0.5 text-xs font-mono font-bold text-amber-400"
                >
                  <IconStar class="size-3.5 fill-current" />
                  {{ rev.rating }}/10
                </span>
              </div>

              <p
                v-if="rev.body"
                class="whitespace-pre-line pl-[46px] text-sm leading-relaxed text-base-content/90"
              >
                {{ rev.body }}
              </p>
            </article>
          </div>

          <p v-else class="py-2 text-xs text-dim">
            No reviews yet. Be the first to share what you think.
          </p>
        </section>

        <!-- Rights disclaimer -->
        <section class="plate p-4 sm:p-5">
          <div class="flex gap-3">
            <IconInfo class="mt-0.5 size-4 shrink-0 text-dim" />
            <div class="space-y-1 text-xs leading-relaxed text-dim">
              <p class="font-semibold text-base-content/80">
                Artwork &amp; metadata notice
              </p>
              <p>
                Cover art, images, trademarks and other media metadata shown on this
                page belong to their original authors, artists or publishers. Solar
                Network displays them for identification and discussion only and
                claims no ownership. For licensing or reuse, please contact the
                original rights holder.
              </p>
            </div>
          </div>
        </section>
      </template>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { SnAccount } from "~/types/auth";
import type {
  PulsarCollectionItem,
  PulsarReview,
  PulsarReviewStats,
  PulsarShelf,
  PulsarUnifiedMedia,
} from "~/types/pulsar";
import {
  addPulsarCollectionItem,
  addPulsarFavourite,
  createPulsarCollection,
  deletePulsarReview,
  fetchAccount,
  fetchPulsarCollection,
  fetchPulsarFavourites,
  fetchPulsarMedia,
  fetchPulsarMediaReviews,
  fetchPulsarMediaReviewStats,
  fetchPulsarMyCollections,
  fetchPulsarMyReview,
  removePulsarFavourite,
  savePulsarReview,
  updatePulsarCollectionItem,
} from "~/utils/api";

type WorkStatus =
  | "watching"
  | "plan_to_watch"
  | "completed"
  | "on_hold"
  | "dropped";

const props = defineProps<{
  id: string;
}>();

const auth = useAuth();
const isAuthenticated = computed(() => auth.isAuthenticated.value);

const { data: media, pending, refresh: refreshMedia } = await useAsyncData<PulsarUnifiedMedia | null>(
  () => `pulsar-media-${props.id}`,
  () => fetchPulsarMedia(props.id),
  { watch: [() => props.id] },
);

const catalogId = computed(() => {
  const id = media.value?.id;
  if (!id || id === "00000000-0000-0000-0000-000000000000") return "";
  return id;
});

const reviewKey = computed(() => `pulsar-media-reviews-${props.id}`);

const {
  data: reviewData,
  pending: reviewsPending,
  refresh: refreshReviews,
} = await useAsyncData(
  () => reviewKey.value,
  async (): Promise<{
    reviews: PulsarReview[];
    stats: PulsarReviewStats | null;
  }> => {
    if (!catalogId.value) return { reviews: [], stats: null };
    const [list, stats] = await Promise.all([
      fetchPulsarMediaReviews(catalogId.value, 50),
      fetchPulsarMediaReviewStats(catalogId.value),
    ]);
    return { reviews: list.items, stats };
  },
  { watch: [catalogId] },
);

const reviews = computed(() => reviewData.value?.reviews ?? []);
const reviewStats = computed(() => reviewData.value?.stats ?? null);

const coverUrl = computed(
  () => media.value?.artwork_url || media.value?.image_url || "",
);
const summaryText = computed(
  () => media.value?.description?.trim() || media.value?.bio?.trim() || "",
);

const seoTitle = computed(() => {
  if (!media.value) return "Media · Pulsar";
  return media.value.subtitle
    ? `${media.value.title} · ${media.value.subtitle}`
    : `${media.value.title} · Pulsar`;
});

const seoDescription = computed(() => {
  if (!media.value) return "Explore media on Pulsar · Solar Network.";
  if (media.value.description?.trim()) return media.value.description.trim();
  if (media.value.subtitle)
    return `${media.value.title} by ${media.value.subtitle} on Pulsar`;
  return `${media.value.title} on Pulsar`;
});

const ogType = computed(() => {
  switch (media.value?.domain) {
    case "music": return "music.song";
    case "video":
    case "anime": return "video.movie";
    default: return "website";
  }
});

// Only pass the canonical catalog id — a share route may arrive with a URN,
// while the OG endpoint resolves catalog rows by id.
const ogMediaId = computed(() => media.value?.id || props.id);

defineOgImage("PulsarMediaOgImage", {
  mediaId: ogMediaId,
});

useSolarSeo({
  title: () => seoTitle.value,
  description: () => seoDescription.value,
  image: () => coverUrl.value,
  url: () =>
    media.value?.share_url ||
    `https://solian.app/share/m/${encodeURIComponent(props.id)}`,
  type: "website",
});

useSeoMeta({
  // Share links are public previews, not canonical pages: keep them out of
  // search results even when a crawler reaches them through an old link.
  robots: "noindex, nofollow",
  ogType: () => ogType.value as "website" | "music.song" | "video.movie",
  twitterCard: "summary_large_image",
});

// Reviews, ratings and collections state
const myReview = ref<PulsarReview | null>(null);
const myRating = ref<number | null>(null);
const myBody = ref("");
const savingReview = ref(false);
const reviewError = ref("");
const reviewFeedback = ref("");

const collections = ref<PulsarShelf[]>([]);
const selectedCollection = ref("");
const isFavourited = ref(false);
const savingFavourite = ref(false);
const savingCollection = ref(false);
const actionFeedback = ref("");

const trackedCollection = ref<PulsarShelf | null>(null);
const trackedItem = ref<PulsarCollectionItem | null>(null);
const savingStatus = ref<WorkStatus | null>(null);
const refreshing = ref(false);

const accountCache = ref<Record<string, SnAccount | null>>({});

const workStatuses: Array<{
  value: WorkStatus;
  label: string;
  dot: string;
  active: string;
}> = [
  {
    value: "watching",
    label: "In progress",
    dot: "bg-sky-400",
    active: "border-sky-400/50 bg-sky-400/15 text-sky-400",
  },
  {
    value: "plan_to_watch",
    label: "Plan to watch",
    dot: "bg-violet-400",
    active: "border-violet-400/50 bg-violet-400/15 text-violet-400",
  },
  {
    value: "completed",
    label: "Completed",
    dot: "bg-emerald-400",
    active: "border-emerald-400/50 bg-emerald-400/15 text-emerald-400",
  },
  {
    value: "on_hold",
    label: "On hold",
    dot: "bg-amber-400",
    active: "border-amber-400/50 bg-amber-400/15 text-amber-400",
  },
  {
    value: "dropped",
    label: "Dropped",
    dot: "bg-rose-400",
    active: "border-rose-400/50 bg-rose-400/15 text-rose-400",
  },
];

const trackedStatus = computed<WorkStatus | "">(
  () => (trackedItem.value?.status as WorkStatus | undefined) || "",
);
const trackedStatusMeta = computed(() =>
  workStatuses.find((status) => status.value === trackedStatus.value) ?? null,
);

const ratingCount = computed(() => Number(reviewStats.value?.count ?? 0));
const reviewTotal = computed(() =>
  Number(reviewStats.value?.review_count ?? reviewStats.value?.count ?? 0),
);
const trackerCount = computed(() => Number(reviewStats.value?.tracker_count ?? 0));
const scrobbleCount = computed(() => Number(reviewStats.value?.scrobble_count ?? 0));

const averageRating = computed(() => {
  if (ratingCount.value === 0) return null;
  const value = reviewStats.value?.average ?? reviewStats.value?.average_rating;
  return typeof value === "number" && value > 0 ? value.toFixed(1) : null;
});

const ratingDistribution = computed(() => {
  const distribution = reviewStats.value?.distribution ?? {};
  return Array.from({ length: 10 }, (_, index) => {
    const score = index + 1;
    return {
      score,
      count: Number(distribution[score] ?? distribution[String(score)] ?? 0),
    };
  });
});

const maxRatingBucket = computed(() =>
  Math.max(1, ...ratingDistribution.value.map((bucket) => bucket.count)),
);

const statusBreakdown = computed(() =>
  workStatuses
    .map((status) => ({
      ...status,
      count: Number(reviewStats.value?.status_counts?.[status.value] ?? 0),
    }))
    .filter((entry) => entry.count > 0),
);

const hasReviewInput = computed(
  () => myRating.value !== null || myBody.value.trim().length > 0,
);

const hasReviewChanges = computed(() => {
  const existingRating = myReview.value?.rating ?? null;
  const existingBody = myReview.value?.body?.trim() ?? "";
  return (
    myRating.value !== existingRating || myBody.value.trim() !== existingBody
  );
});

function ratingBarHeight(count: number): number {
  if (count <= 0) return 0;
  return Math.max(6, (count / maxRatingBucket.value) * 100);
}

function statusPillClass(value: WorkStatus): string {
  const status = workStatuses.find((entry) => entry.value === value);
  if (trackedStatus.value === value && status) return status.active;
  return "border-base-300 bg-base-100 text-dim hover:text-base-content";
}

async function loadReviewAccounts(list: PulsarReview[]) {
  const ids = [...new Set(list.map((review) => review.account_id).filter(Boolean))];
  const missing = ids.filter((id) => !(id in accountCache.value));
  if (!missing.length) return;
  await Promise.all(
    missing.map(async (id) => {
      try {
        accountCache.value[id] = await fetchAccount(id);
      } catch {
        accountCache.value[id] = null;
      }
    }),
  );
}

watch(
  reviews,
  (list) => {
    if (!import.meta.client || !list.length) return;
    void loadReviewAccounts(list);
  },
  { immediate: true },
);

function reviewAuthor(accountId: string): SnAccount | null {
  return accountCache.value[accountId] ?? null;
}

function authorLabel(accountId: string): string {
  const account = reviewAuthor(accountId);
  if (account) return account.nick || account.name;
  return accountId in accountCache.value ? "Solar Network member" : "Loading…";
}

function authorLink(accountId: string): string | undefined {
  const account = reviewAuthor(accountId);
  return account ? `/@${account.name}` : undefined;
}

function isMyReview(review: PulsarReview): boolean {
  return Boolean(auth.user.value?.id && review.account_id === auth.user.value.id);
}

async function loadMyReview() {
  if (!catalogId.value || !isAuthenticated.value) return;
  const mine = await fetchPulsarMyReview(catalogId.value);
  myReview.value = mine;
  myRating.value = mine?.rating ?? null;
  myBody.value = mine?.body ?? "";
}

async function loadFavourites() {
  if (!catalogId.value || !isAuthenticated.value) return;
  const favourites = await fetchPulsarFavourites(media.value?.domain);
  isFavourited.value = Boolean(
    favourites?.items?.some(
      (item) =>
        item.catalog_id === catalogId.value ||
        item.catalog_item?.id === catalogId.value,
    ),
  );
}

async function loadCollections() {
  if (!catalogId.value || !isAuthenticated.value) return;
  const shelves = await fetchPulsarMyCollections(50);
  collections.value = shelves.filter((shelf) => shelf.kind !== "favorites");

  trackedCollection.value = null;
  trackedItem.value = null;

  const domain = media.value?.domain;
  // The list endpoint does not embed items, so only same-domain collections
  // are fetched in full — that is where a tracked work can live.
  const candidates = collections.value
    .filter((shelf) => !domain || shelf.domain === domain)
    .slice(0, 12);

  const details = await Promise.all(
    candidates.map((shelf) => fetchPulsarCollection(shelf.id)),
  );

  for (const detail of details) {
    if (!detail) continue;
    const item = detail.items?.find(
      (entry) =>
        entry.catalog_id === catalogId.value ||
        entry.catalog_item?.id === catalogId.value,
    );
    if (item) {
      trackedCollection.value = detail;
      trackedItem.value = item;
      break;
    }
  }
}

async function loadSignedInData() {
  if (!catalogId.value || !isAuthenticated.value) return;
  await Promise.all([loadMyReview(), loadFavourites(), loadCollections()]);
}

watch(
  [catalogId, isAuthenticated],
  ([id, authed]) => {
    if (!id || !authed || !import.meta.client) return;
    void loadSignedInData();
  },
  { immediate: true },
);

async function markStatus(status: WorkStatus) {
  if (
    !media.value ||
    !catalogId.value ||
    !isAuthenticated.value ||
    savingStatus.value
  )
    return;
  if (trackedStatus.value === status) return;

  savingStatus.value = status;
  actionFeedback.value = "";

  try {
    if (trackedCollection.value && trackedItem.value) {
      const updated = await updatePulsarCollectionItem(
        trackedCollection.value.id,
        trackedItem.value.id,
        { status },
      );
      if (updated) trackedItem.value = updated;
    } else {
      let collection = collections.value.find(
        (shelf) => shelf.domain === media.value?.domain && shelf.kind !== "favorites",
      );

      if (!collection) {
        const created = await createPulsarCollection({
          domain: media.value.domain,
          kind: "watchlist",
          name: `${domainLabel(media.value.domain)} watchlist`,
        });
        if (!created) throw new Error("Could not create a watchlist.");
        collection = created;
        collections.value = [created, ...collections.value];
      }

      await addPulsarCollectionItem(collection.id, {
        catalog_id: catalogId.value,
        urn: media.value.urn,
        title: media.value.title,
        subtitle: media.value.subtitle,
        artwork_url: media.value.artwork_url,
        status,
      });
      await loadCollections();
    }

    await refreshReviews();
    actionFeedback.value = `Marked as ${statusLabel(status)}.`;
  } catch (err) {
    actionFeedback.value =
      err instanceof Error ? err.message : "Failed to update status";
  } finally {
    savingStatus.value = null;
  }
}

function selectRating(score: number) {
  myRating.value = myRating.value === score ? null : score;
}

async function submitReview() {
  if (!catalogId.value) return;
  const body = myBody.value.trim();
  if (myRating.value === null && !body) {
    reviewError.value = "Add a rating or a few words first.";
    return;
  }

  savingReview.value = true;
  reviewError.value = "";
  reviewFeedback.value = "";
  try {
    myReview.value = await savePulsarReview({
      catalog_id: catalogId.value,
      rating: myRating.value ?? undefined,
      body: body || undefined,
    });
    reviewFeedback.value = "Review saved.";
    await refreshReviews();
  } catch (err) {
    reviewError.value =
      err instanceof Error ? err.message : "Failed to save review";
  } finally {
    savingReview.value = false;
  }
}

async function removeMyReview() {
  if (!myReview.value) return;
  savingReview.value = true;
  reviewError.value = "";
  reviewFeedback.value = "";
  try {
    await deletePulsarReview(myReview.value.id);
    myReview.value = null;
    myBody.value = "";
    myRating.value = null;
    reviewFeedback.value = "Review removed.";
    await refreshReviews();
  } catch (err) {
    reviewError.value =
      err instanceof Error ? err.message : "Failed to delete review";
  } finally {
    savingReview.value = false;
  }
}

async function toggleFavourite() {
  if (!media.value || !catalogId.value || !isAuthenticated.value) return;
  savingFavourite.value = true;
  actionFeedback.value = "";
  try {
    if (isFavourited.value) {
      await removePulsarFavourite(catalogId.value);
      isFavourited.value = false;
      actionFeedback.value = "Removed from favourites.";
    } else {
      await addPulsarFavourite({
        catalog_id: catalogId.value,
        domain: media.value.domain,
        title: media.value.title,
        urn: media.value.urn,
      });
      isFavourited.value = true;
      actionFeedback.value = "Added to favourites.";
    }
  } catch (err) {
    actionFeedback.value =
      err instanceof Error ? err.message : "Failed to update favourite";
  } finally {
    savingFavourite.value = false;
  }
}

async function addToCollection() {
  if (!media.value || !catalogId.value || !selectedCollection.value) return;
  savingCollection.value = true;
  actionFeedback.value = "";
  try {
    await addPulsarCollectionItem(selectedCollection.value, {
      catalog_id: catalogId.value,
      urn: media.value.urn,
      title: media.value.title,
      subtitle: media.value.subtitle,
      artwork_url: media.value.artwork_url,
    });
    actionFeedback.value = "Added to collection.";
    selectedCollection.value = "";
    await refreshReviews();
  } catch (err) {
    actionFeedback.value =
      err instanceof Error ? err.message : "Failed to add to collection";
  } finally {
    savingCollection.value = false;
  }
}

async function refreshAll() {
  refreshing.value = true;
  try {
    await Promise.all([
      refreshMedia(),
      refreshReviews(),
      isAuthenticated.value ? loadSignedInData() : Promise.resolve(),
    ]);
  } finally {
    refreshing.value = false;
  }
}

async function sharePage() {
  if (!import.meta.client) return;
  const url =
    media.value?.share_url ||
    `${window.location.origin}/share/m/${encodeURIComponent(props.id)}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: seoTitle.value, text: seoDescription.value, url });
    } catch {
      // The user dismissed the native share sheet.
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    actionFeedback.value = "Link copied.";
  } catch {
    actionFeedback.value = url;
  }
}

function domainLabel(domain: string): string {
  switch (domain) {
    case "music": return "Music";
    case "anime": return "Anime";
    case "book": return "Book";
    case "video": return "Video";
    case "game":
    case "gaming": return "Gaming";
    default: return domain || "Media";
  }
}

function statusLabel(status: WorkStatus): string {
  return workStatuses.find((entry) => entry.value === status)?.label ?? status;
}

function formatTrackDuration(sec: number): string {
  if (!sec || sec <= 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function formatRuntime(sec: number): string {
  if (!sec || sec <= 0) return "0m";
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m ${String(sec % 60).padStart(2, "0")}s`;
}

function formatReviewDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
</script>
