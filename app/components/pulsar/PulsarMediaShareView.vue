<template>
  <NuxtLayout name="app">
    <div class="mx-auto w-full max-w-3xl space-y-6">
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
          <div class="h-44 sm:h-56 w-full overflow-hidden bg-base-200">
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
          </div>

          <div class="p-6 sm:p-8">
            <div class="flex flex-col sm:flex-row gap-5 sm:items-end -mt-16 sm:-mt-20 mb-6">
              <FileImage
                v-if="coverUrl"
                :src="coverUrl"
                :alt="media.title"
                class="h-28 w-28 sm:h-32 sm:w-32 rounded-2xl object-cover shadow-lg ring-2 ring-base-100 bg-base-300 shrink-0"
              />
              <div
                v-else
                class="h-28 w-28 sm:h-32 sm:w-32 rounded-2xl bg-base-300 ring-2 ring-base-100 flex items-center justify-center font-mono text-sm text-dim shrink-0"
              >
                {{ domainLabel(media.domain) }}
              </div>

              <div class="min-w-0 flex-1 pt-2">
                <span class="badge badge-primary badge-sm uppercase tracking-wider">
                  {{ domainLabel(media.domain) }}
                </span>
                <h1 class="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                  {{ media.title }}
                </h1>
                <p v-if="media.subtitle" class="text-base text-primary mt-0.5">
                  {{ media.subtitle }}
                </p>
                <p v-if="media.caption" class="text-sm text-dim">
                  {{ media.caption }}
                </p>
              </div>
            </div>

            <p
              v-if="summaryText"
              class="text-sm leading-relaxed text-base-content/80 whitespace-pre-line mb-6"
            >
              {{ summaryText }}
            </p>

            <div v-if="media.genres?.length" class="flex flex-wrap gap-2 mb-6">
              <span
                v-for="genre in media.genres"
                :key="genre"
                class="rounded-lg bg-base-200 px-2.5 py-1 text-xs text-dim"
              >
                {{ genre }}
              </span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-base-200/70 p-4 mb-6">
              <div>
                <div class="text-lg font-bold font-mono tabular-nums">
                  {{ media.scrobble_count }}
                </div>
                <div class="text-[11px] uppercase tracking-wider text-dim">
                  Scrobbles
                </div>
              </div>

              <div v-if="media.active_listener_count > 0">
                <div class="text-lg font-bold font-mono tabular-nums text-primary">
                  {{ media.active_listener_count }}
                </div>
                <div class="text-[11px] uppercase tracking-wider text-dim">
                  Active Now
                </div>
              </div>

              <div v-if="media.release_date">
                <div class="text-sm font-semibold font-mono mt-1">
                  {{ media.release_date }}
                </div>
                <div class="text-[11px] uppercase tracking-wider text-dim">
                  Released
                </div>
              </div>

              <div v-if="media.duration_seconds">
                <div class="text-sm font-semibold font-mono mt-1 tabular-nums">
                  {{ formatTrackDuration(media.duration_seconds) }}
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
                class="btn btn-sm btn-ghost bg-base-200 rounded-xl gap-1.5"
              >
                <span>{{ link.label }}</span>
                <IconExternalLink class="size-3.5 text-dim" />
              </a>
            </div>
          </div>
        </article>

        <!-- Album Tracklist (when available) -->
        <section v-if="media.tracks?.length" class="plate p-5 sm:p-6 space-y-3">
          <h2 class="text-xs font-mono uppercase tracking-wider text-dim">
            Tracklist ({{ media.tracks.length }})
          </h2>
          <div class="divide-y divide-base-300/50">
            <div
              v-for="(track, idx) in media.tracks"
              :key="track.recording_mbid || `${track.disc}-${track.position}-${idx}`"
              class="flex items-center gap-3 py-2.5 text-sm"
            >
              <span class="w-6 text-right text-xs font-mono text-dim shrink-0">
                {{ track.position ?? idx + 1 }}
              </span>
              <div class="min-w-0 flex-1">
                <div class="font-medium truncate">{{ track.title }}</div>
                <div v-if="track.artist" class="text-xs text-dim truncate">
                  {{ track.artist }}
                </div>
              </div>
              <span v-if="track.length_ms" class="text-xs font-mono text-dim shrink-0">
                {{ formatTrackDuration(Math.round(track.length_ms / 1000)) }}
              </span>
            </div>
          </div>
        </section>

        <!-- Signed-in Actions -->
        <section v-if="catalogId && isAuthenticated" class="plate p-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            class="btn btn-sm rounded-xl gap-1.5"
            :class="isFavourited ? 'btn-primary' : 'btn-ghost bg-base-200'"
            @click="toggleFavourite"
          >
            <IconHeart class="size-4" :class="{ 'fill-current': isFavourited }" />
            <span>{{ isFavourited ? 'Favourited' : 'Favourite' }}</span>
          </button>

          <div v-if="collections.length" class="flex items-center gap-2">
            <select
              v-model="selectedCollection"
              class="select select-sm select-bordered bg-base-200 rounded-xl"
            >
              <option value="" disabled>Add to collection...</option>
              <option v-for="col in collections" :key="col.id" :value="col.id">
                {{ col.name }}
              </option>
            </select>
            <button
              type="button"
              class="btn btn-sm btn-ghost bg-base-200 rounded-xl gap-1"
              :disabled="!selectedCollection"
              @click="addToCollection"
            >
              <IconPlus class="size-3.5" />
              <span>Add</span>
            </button>
          </div>

          <span v-if="actionFeedback" class="text-xs text-primary ml-auto">
            {{ actionFeedback }}
          </span>
        </section>

        <!-- Reviews & Ratings -->
        <section v-if="catalogId" class="plate p-5 sm:p-6 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-xs font-mono uppercase tracking-wider text-primary">
                Reviews &amp; Ratings
              </h2>
              <p v-if="reviewStats" class="text-xs text-dim mt-0.5">
                {{ reviewStats.count }} {{ reviewStats.count === 1 ? 'review' : 'reviews' }}
                <span v-if="avgRatingValue !== null">
                  · Average <strong class="text-base-content font-mono">{{ avgRatingValue.toFixed(1) }}/10</strong>
                </span>
              </p>
            </div>
          </div>

          <div v-if="reviewError" class="alert alert-error rounded-xl text-sm">
            {{ reviewError }}
          </div>
          <div v-if="reviewFeedback" class="alert alert-success rounded-xl text-sm">
            {{ reviewFeedback }}
          </div>

          <form
            v-if="isAuthenticated"
            class="rounded-xl bg-base-200/70 p-4 space-y-3"
            @submit.prevent="submitReview"
          >
            <div class="flex flex-wrap items-center justify-between gap-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-dim">
                {{ myReview ? 'Your Review' : 'Write a Review' }}
              </span>
              <div class="flex items-center gap-2">
                <label class="text-xs text-dim">Rating</label>
                <input
                  v-model.number="myRating"
                  type="number"
                  min="1"
                  max="10"
                  class="input input-xs input-bordered w-16 bg-base-100 text-center font-mono"
                />
                <span class="text-xs text-dim">/10</span>
              </div>
            </div>

            <textarea
              v-model="myBody"
              rows="3"
              placeholder="Share your thoughts..."
              class="textarea textarea-bordered w-full bg-base-100 rounded-xl text-sm"
            />

            <div class="flex items-center justify-between gap-2">
              <button
                v-if="myReview"
                type="button"
                class="btn btn-xs btn-ghost text-error gap-1"
                :disabled="savingReview"
                @click="removeMyReview"
              >
                <IconTrash2 class="size-3.5" />
                <span>Delete</span>
              </button>
              <span v-else />

              <button
                type="submit"
                class="btn btn-sm btn-primary rounded-xl"
                :disabled="savingReview"
              >
                {{ savingReview ? 'Saving...' : 'Save Review' }}
              </button>
            </div>
          </form>

          <div v-if="reviews.length" class="divide-y divide-base-300/50">
            <div v-for="rev in reviews" :key="rev.id" class="py-3 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span v-if="rev.rating" class="inline-flex items-center gap-1 text-xs font-mono font-bold text-amber-400">
                  <IconStar class="size-3.5 fill-current" />
                  <span>{{ rev.rating }}/10</span>
                </span>
                <span class="text-xs font-mono text-dim ml-auto">
                  {{ formatReviewDate(rev.created_at) }}
                </span>
              </div>
              <p v-if="rev.body" class="text-sm text-base-content/90 whitespace-pre-line">
                {{ rev.body }}
              </p>
            </div>
          </div>
          <p v-else class="text-xs text-dim">
            No reviews yet.
          </p>
        </section>
      </template>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type {
  PulsarReview,
  PulsarReviewStats,
  PulsarShelf,
  PulsarUnifiedMedia,
} from '~/types/pulsar'
import {
  addPulsarCollectionItem,
  addPulsarFavourite,
  deletePulsarReview,
  fetchPulsarMedia,
  fetchPulsarMediaReviews,
  fetchPulsarMediaReviewStats,
  fetchPulsarMyCollections,
  fetchPulsarMyReview,
  removePulsarFavourite,
  savePulsarReview,
} from '~/utils/api'

const props = defineProps<{
  id: string
}>()

const auth = useAuth()
const isAuthenticated = computed(() => auth.isAuthenticated.value)

const { data: media, pending } = await useAsyncData<PulsarUnifiedMedia | null>(
  () => `pulsar-media-${props.id}`,
  () => fetchPulsarMedia(props.id),
  { watch: [() => props.id] },
)

const catalogId = computed(() => {
  const id = media.value?.id
  if (!id || id === '00000000-0000-0000-0000-000000000000') return ''
  return id
})

const coverUrl = computed(() => media.value?.artwork_url || media.value?.image_url || '')
const summaryText = computed(() => media.value?.description?.trim() || media.value?.bio?.trim() || '')

const seoTitle = computed(() => {
  if (!media.value) return 'Media · Pulsar'
  return media.value.subtitle
    ? `${media.value.title} · ${media.value.subtitle}`
    : `${media.value.title} · Pulsar`
})

const seoDescription = computed(() => {
  if (!media.value) return 'Explore media on Pulsar · Solar Network.'
  if (media.value.description?.trim()) return media.value.description.trim()
  if (media.value.subtitle) return `${media.value.title} by ${media.value.subtitle} on Pulsar`
  return `${media.value.title} on Pulsar`
})

const ogType = computed(() => {
  switch (media.value?.domain) {
    case 'music': return 'music.song'
    case 'video':
    case 'anime': return 'video.movie'
    default: return 'website'
  }
})

useSolarSeo({
  title: () => seoTitle.value,
  description: () => seoDescription.value,
  image: () => coverUrl.value,
  url: () => media.value?.share_url || `https://solian.app/share/m/${encodeURIComponent(props.id)}`,
  type: 'website',
})

useSeoMeta({
  ogType: () => ogType.value as 'website' | 'music.song' | 'video.movie',
  twitterCard: 'summary_large_image',
})

// Reviews & collections state
const reviews = ref<PulsarReview[]>([])
const reviewStats = ref<PulsarReviewStats | null>(null)
const myReview = ref<PulsarReview | null>(null)
const myRating = ref<number>(8)
const myBody = ref('')
const savingReview = ref(false)
const reviewError = ref('')
const reviewFeedback = ref('')

const collections = ref<PulsarShelf[]>([])
const selectedCollection = ref('')
const isFavourited = ref(false)
const actionFeedback = ref('')

const avgRatingValue = computed(() => {
  const v = reviewStats.value?.average ?? reviewStats.value?.average_rating
  return typeof v === 'number' && v > 0 ? v : null
})

async function loadReviews() {
  if (!catalogId.value) return
  const [listRes, statsRes] = await Promise.all([
    fetchPulsarMediaReviews(catalogId.value, 20),
    fetchPulsarMediaReviewStats(catalogId.value),
  ])
  reviews.value = listRes.items
  reviewStats.value = statsRes
}

async function loadSignedInData() {
  if (!catalogId.value || !isAuthenticated.value) return
  const [cols, mine] = await Promise.all([
    fetchPulsarMyCollections(50),
    fetchPulsarMyReview(catalogId.value),
  ])
  collections.value = cols.filter((c) => c.kind !== 'favorites')
  myReview.value = mine
  if (mine) {
    if (mine.rating) myRating.value = mine.rating
    myBody.value = mine.body ?? ''
  }
}

watch(
  [catalogId, isAuthenticated],
  ([cid]) => {
    if (!cid || !import.meta.client) return
    void loadReviews()
    void loadSignedInData()
  },
  { immediate: true },
)

async function toggleFavourite() {
  if (!media.value || !catalogId.value || !isAuthenticated.value) return
  actionFeedback.value = ''
  try {
    if (isFavourited.value) {
      await removePulsarFavourite(catalogId.value)
      isFavourited.value = false
    } else {
      await addPulsarFavourite({
        catalog_id: catalogId.value,
        domain: media.value.domain,
        title: media.value.title,
        urn: media.value.urn,
      })
      isFavourited.value = true
    }
  } catch (err) {
    actionFeedback.value = err instanceof Error ? err.message : 'Failed to update favourite'
  }
}

async function addToCollection() {
  if (!media.value || !catalogId.value || !selectedCollection.value) return
  actionFeedback.value = ''
  try {
    await addPulsarCollectionItem(selectedCollection.value, {
      catalog_id: catalogId.value,
      urn: media.value.urn,
      title: media.value.title,
    })
    actionFeedback.value = 'Added to collection.'
  } catch (err) {
    actionFeedback.value = err instanceof Error ? err.message : 'Failed to add to collection'
  }
}

async function submitReview() {
  if (!catalogId.value) return
  savingReview.value = true
  reviewError.value = ''
  reviewFeedback.value = ''
  try {
    myReview.value = await savePulsarReview({
      catalog_id: catalogId.value,
      rating: myRating.value || undefined,
      body: myBody.value.trim() || undefined,
    })
    reviewFeedback.value = 'Review saved.'
    await loadReviews()
  } catch (err) {
    reviewError.value = err instanceof Error ? err.message : 'Failed to save review'
  } finally {
    savingReview.value = false
  }
}

async function removeMyReview() {
  if (!myReview.value) return
  savingReview.value = true
  reviewError.value = ''
  reviewFeedback.value = ''
  try {
    await deletePulsarReview(myReview.value.id)
    myReview.value = null
    myBody.value = ''
    myRating.value = 8
    reviewFeedback.value = 'Review removed.'
    await loadReviews()
  } catch (err) {
    reviewError.value = err instanceof Error ? err.message : 'Failed to delete review'
  } finally {
    savingReview.value = false
  }
}

function domainLabel(d: string): string {
  switch (d) {
    case 'music': return 'Music'
    case 'anime': return 'Anime'
    case 'book': return 'Book'
    case 'video': return 'Video'
    case 'game':
    case 'gaming': return 'Gaming'
    default: return d || 'Media'
  }
}

function formatTrackDuration(sec: number): string {
  if (!sec || sec <= 0) return '0:00'
  const mins = Math.floor(sec / 60)
  const rem = sec % 60
  return `${mins}:${String(rem).padStart(2, '0')}`
}

function formatReviewDate(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}
</script>
