<script setup lang="ts">
import type { PulsarReviewStats, PulsarUnifiedMedia } from '~/types/pulsar'

const { mediaId } = defineProps<{
  mediaId: string
}>()

const runtimeConfig = useRuntimeConfig()
const apiBaseUrl = runtimeConfig.public.apiBaseUrl as string

// The share page is also rendered for crawlers, so the card is built from the
// same public metadata and review-stats endpoints the page reads.
const { data } = await useAsyncData(
  `og-pulsar-media-${mediaId}`,
  async () => {
    const [media, stats] = await Promise.all([
      $fetch<PulsarUnifiedMedia>(
        `${apiBaseUrl}/pulsar/m/${encodeURIComponent(mediaId)}`,
      ).catch(() => null),
      $fetch<PulsarReviewStats>(
        `${apiBaseUrl}/pulsar/reviews/stats?catalog_id=${encodeURIComponent(mediaId)}`,
      ).catch(() => null),
    ])
    return { media, stats }
  },
  { server: true },
)

const media = computed(() => data.value?.media ?? null)
const stats = computed(() => data.value?.stats ?? null)

function truncate(value: string, limit: number): string {
  return value.length > limit ? `${value.slice(0, limit)}…` : value
}

const title = computed(() => truncate(media.value?.title || 'Pulsar media', 76))
const subtitle = computed(() => truncate(media.value?.subtitle || '', 90))
const caption = computed(() => truncate(media.value?.caption || '', 80))
const artworkUrl = computed(
  () => media.value?.artwork_url || media.value?.image_url || '',
)

const domainLabel = computed(() => {
  switch (media.value?.domain) {
    case 'music': return 'Music'
    case 'anime': return 'Anime'
    case 'book': return 'Book'
    case 'video': return 'Video'
    case 'game':
    case 'gaming': return 'Gaming'
    default: return media.value?.domain || 'Media'
  }
})

const rating = computed(() => {
  const value = stats.value?.average ?? stats.value?.average_rating
  return typeof value === 'number' && value > 0 ? value.toFixed(1) : ''
})

const reviewCount = computed(() => {
  const value = stats.value?.review_count ?? stats.value?.count ?? 0
  return Number(value) || 0
})

const scrobbleCount = computed(() => {
  const value = stats.value?.scrobble_count ?? media.value?.scrobble_count ?? 0
  return Number(value) || 0
})

const releaseDate = computed(() => media.value?.release_date?.trim() || '')

const durationLabel = computed(() => {
  const seconds = media.value?.duration_seconds ?? 0
  if (!seconds || seconds <= 0) return ''
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${minutes}m ${String(seconds % 60).padStart(2, '0')}s`
})

const titleSize = computed(() => {
  if (title.value.length > 40) return 40
  if (title.value.length > 24) return 48
  return 58
})

const metaItems = computed(() =>
  [
    rating.value ? `★ ${rating.value}/10` : '',
    reviewCount.value > 0 ? `${reviewCount.value} reviews` : '',
    scrobbleCount.value > 0 ? `${scrobbleCount.value} scrobbles` : '',
    releaseDate.value,
    durationLabel.value,
  ].filter(Boolean),
)
</script>

<template>
  <div
    style="width: 100%; height: 100%; position: relative; overflow: hidden; font-family: 'Nunito', 'Noto Sans SC', sans-serif;"
  >
    <!-- Blurred artwork gives the share card its colour without cropping it. -->
    <img
      v-if="artworkUrl"
      :src="artworkUrl"
      alt=""
      style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: blur(26px); transform: scale(1.18); opacity: 0.75;"
    />
    <div
      style="position: absolute; inset: 0; background: linear-gradient(135deg, #0f172a 0%, #1e293b 45%, #0f172a 100%); opacity: 0.55;"
    />
    <div
      style="position: absolute; inset: 0; background: linear-gradient(0deg, rgba(2, 6, 23, 0.94) 0%, rgba(2, 6, 23, 0.62) 48%, rgba(2, 6, 23, 0.35) 100%);"
    />
    <div
      style="position: absolute; inset: 0; background-image: radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px); background-size: 28px 28px; opacity: 0.5;"
    />

    <!-- Branding -->
    <div
      style="position: absolute; top: 44px; left: 56px; display: flex; align-items: center; gap: 12px; z-index: 2;"
    >
      <img src="/icon-outline.svg" alt="" style="width: 34px; height: 34px;" />
      <span style="color: #fff; font-size: 19px; font-weight: 600; opacity: 0.9;">
        Pulsar · Solar Network
      </span>
    </div>

    <div
      style="position: absolute; top: 50px; right: 56px; z-index: 2; border: 1px solid rgba(255,255,255,0.22); background: rgba(15, 23, 42, 0.55); border-radius: 999px; padding: 7px 16px; color: #e2e8f0; font-size: 16px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase;"
    >
      {{ domainLabel }}
    </div>

    <!-- Work summary -->
    <div
      style="position: absolute; left: 56px; right: 56px; bottom: 82px; display: flex; align-items: flex-end; gap: 34px; z-index: 2;"
    >
      <div
        v-if="artworkUrl"
        style="width: 236px; height: 236px; flex-shrink: 0; overflow: hidden; border-radius: 22px; border: 2px solid rgba(255,255,255,0.22); box-shadow: 0 24px 60px rgba(0,0,0,0.55); background: rgba(15, 23, 42, 0.7);"
      >
        <img
          :src="artworkUrl"
          alt=""
          style="width: 100%; height: 100%; object-fit: cover;"
        />
      </div>
      <div
        v-else
        style="width: 236px; height: 236px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border-radius: 22px; border: 2px solid rgba(255,255,255,0.18); background: linear-gradient(135deg, #4338ca, #7c3aed); color: #fff; font-size: 42px; font-weight: 800;"
      >
        {{ domainLabel.slice(0, 1) }}
      </div>

      <div style="min-width: 0; flex: 1; padding-bottom: 4px; display: flex; flex-direction: column; align-items: flex-start;">
        <h1
          style="display: block; width: 100%; margin: 0 0 12px 0; color: #fff; font-weight: 800; letter-spacing: -0.8px; line-height: 1.12; text-shadow: 0 3px 18px rgba(0,0,0,0.55);"
          :style="{ fontSize: `${titleSize}px` }"
        >
          {{ title }}
        </h1>
        <p
          v-if="subtitle"
          style="display: block; width: 100%; margin: 0; color: #c7d2fe; font-size: 24px; font-weight: 600; line-height: 1.35;"
        >
          {{ subtitle }}
        </p>
        <p
          v-if="caption && caption !== subtitle"
          style="display: block; width: 100%; margin: 6px 0 0 0; color: rgba(226, 232, 240, 0.72); font-size: 19px; font-weight: 400; line-height: 1.35;"
        >
          {{ caption }}
        </p>

        <div style="display: flex; flex-wrap: wrap; gap: 10px 20px; margin-top: 18px;">
          <span
            v-for="item in metaItems"
            :key="item"
            style="color: rgba(226, 232, 240, 0.82); font-size: 18px; font-weight: 600;"
          >
            {{ item }}
          </span>
        </div>
      </div>
    </div>

    <!-- Rights note -->
    <p
      style="position: absolute; left: 56px; right: 56px; bottom: 28px; margin: 0; color: rgba(226, 232, 240, 0.55); font-size: 15px; line-height: 1.35; z-index: 2;"
    >
      Artwork, cover images and metadata belong to their original authors,
      artists or publishers. Shown for identification only; Solar Network
      claims no ownership.
    </p>

    <div
      style="position: absolute; bottom: 0; left: 0; right: 0; height: 5px; background: linear-gradient(90deg, #6366f1, #38bdf8, #8b5cf6);"
    />
  </div>
</template>
