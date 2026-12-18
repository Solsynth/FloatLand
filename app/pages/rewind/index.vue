<template>
  <NuxtLayout name="app">
    <div ref="indexRootRef" class="mx-auto max-w-4xl space-y-10 px-page pb-20 pt-6 sm:px-page-wide sm:pt-10">
      <!-- Atmospheric Almanac Hero -->
      <header class="rewind-index-hero relative overflow-hidden rounded-sheet bg-raised p-7 sm:p-11">
        <RewindOrrerySvg
          variant="emblem"
          :seed="currentYear"
          class="rewind-index-orrery absolute -right-16 -top-16 h-72 w-72 opacity-75 sm:-right-10 sm:-top-12 sm:h-80 sm:w-80"
        />

        <div class="relative z-10 max-w-lg space-y-4">
          <div class="inline-flex items-center gap-2 rounded-full bg-base-200/90 px-3 py-1 text-xs font-semibold text-primary">
            <span class="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Solar Almanac</span>
          </div>
          <h1 class="text-3xl font-extrabold tracking-tight text-base-content sm:text-5xl">
            Rewind
          </h1>
          <p class="text-sm leading-relaxed text-dim sm:text-[15px]">
            One chronicle per year, woven from your listening, writing, conversations, and daily rhythm across every Solar service. Entries stay private until you choose to share them.
          </p>

          <!-- Gather / Generate bar -->
          <div class="pt-2 space-y-2.5">
            <div class="flex flex-wrap items-center gap-2">
              <button
                v-for="y in generatableYears"
                :key="y"
                type="button"
                class="chip"
                :class="{ 'chip-active': y === generateYear }"
                @click="generateYear = y"
              >
                {{ y }}
              </button>
              <button
                type="button"
                class="btn btn-sm btn-primary gap-1.5"
                :disabled="generating"
                @click="generate"
              >
                <IconLoader v-if="generating" class="size-3.5 animate-spin" />
                <IconSparkles v-else class="size-3.5" />
                <span>{{ generating ? 'Gathering your year...' : hasGeneratedYear ? `Refresh ${generateYear}` : `Gather ${generateYear}` }}</span>
              </button>
            </div>
            <p v-if="generateError" class="text-xs text-error">{{ generateError }}</p>
            <p v-else-if="hasGeneratedYear" class="text-xs text-dim">
              {{ generateYear }} already has a volume. Refreshing updates the story while keeping its visibility and share link.
            </p>
          </div>
        </div>
      </header>

      <!-- Entries Shelf -->
      <section class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-base font-bold text-base-content">Your volumes</h2>
          <span v-if="entries.length" class="font-mono text-xs text-faint">
            {{ entries.length }} {{ entries.length === 1 ? 'year' : 'years' }}
          </span>
        </div>

        <div v-if="loading" class="plate flex items-center gap-3 p-7 text-sm text-dim">
          <IconLoader class="size-4 animate-spin text-primary" />
          <span>Loading your rewind volumes...</span>
        </div>

        <div v-else-if="loadError" class="plate space-y-3 p-9 text-center text-sm text-dim">
          <p>{{ loadError }}</p>
          <button type="button" class="btn btn-sm" @click="load">Retry</button>
        </div>

        <div v-else-if="!entries.length" class="plate space-y-3 p-10 text-center">
          <RewindChapterMotif motif="prologue" class="mx-auto h-28 w-28 opacity-75" />
          <p class="text-base font-bold text-base-content">No volumes gathered yet</p>
          <p class="mx-auto max-w-sm text-sm text-dim">
            Pick a year above to assemble your first Solar Rewind story.
          </p>
        </div>

        <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <article
            v-for="entry in entries"
            :key="entry.id"
            class="rewind-volume-card group relative flex flex-col justify-between overflow-hidden rounded-sheet bg-raised p-6 transition-colors hover:bg-raised-hover"
          >
            <RewindOrrerySvg
              variant="compact"
              :seed="entry.year"
              class="absolute -bottom-12 -right-12 h-44 w-44 opacity-50 transition-transform duration-500 group-hover:scale-105"
            />

            <div class="relative z-10 space-y-3">
              <div class="flex items-start justify-between gap-3">
                <NuxtLink :to="`/rewind/${entry.year}`" class="block">
                  <div class="font-extrabold leading-none tracking-[-0.04em] tabular-nums text-base-content text-5xl">
                    {{ entry.year }}
                  </div>
                  <div class="mt-1.5 text-xs font-semibold text-primary">
                    {{ serviceCount(entry) }} {{ serviceCount(entry) === 1 ? 'chapter' : 'chapters' }} gathered
                  </div>
                </NuxtLink>

                <select
                  class="select select-xs"
                  :value="entry.visibility"
                  :disabled="updating === entry.year"
                  aria-label="Entry visibility"
                  @change="changeVisibility(entry, $event)"
                >
                  <option value="private">Private</option>
                  <option value="unlisted">Unlisted</option>
                  <option value="public">Public</option>
                </select>
              </div>

              <p
                v-if="entry.data?.summaries?.overall"
                class="line-clamp-3 text-[13px] leading-relaxed text-dim"
              >
                {{ entry.data.summaries.overall }}
              </p>
              <p v-else class="text-[13px] leading-relaxed text-faint">
                Open this volume to explore your {{ entry.year }} activity across Solar.
              </p>
            </div>

            <div class="relative z-10 mt-6 space-y-3">
              <div class="flex flex-wrap items-center gap-2">
                <NuxtLink :to="`/rewind/${entry.year}`" class="btn btn-sm btn-primary gap-1.5">
                  <IconBookOpen class="size-3.5" />
                  <span>Open story</span>
                </NuxtLink>
                <button
                  v-if="entry.share_code"
                  type="button"
                  class="btn btn-sm btn-ghost gap-1.5"
                  @click="copyShare(entry)"
                >
                  <IconCopy class="size-3.5" />
                  <span>Copy link</span>
                </button>
              </div>

              <div v-if="entry.share_code" class="mono-id truncate">
                {{ shareUrl(entry.share_code) }}
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { RewindEntry, RewindVisibility } from '~/types/rewind'

const toast = useAppToast()
const currentYear = new Date().getFullYear()
const generatableYears = [currentYear, currentYear - 1, currentYear - 2]
const generateYear = ref(currentYear)

const indexRootRef = ref<HTMLElement | null>(null)
const entries = ref<RewindEntry[]>([])
const loading = ref(true)
const loadError = ref('')
const generating = ref(false)
const updating = ref<number | null>(null)
const generateError = ref('')

const hasGeneratedYear = computed(() => entries.value.some((entry) => entry.year === generateYear.value))

const SERVICE_KEYS = [
  'pulsar',
  'sphere',
  'stargate',
  'metoer',
  'messager',
  'drive',
  'valve',
  'ideask',
  'flywheel',
  'persona',
  'express',
  'elecpostal',
] as const

function serviceCount(entry: RewindEntry): number {
  const data = entry.data ?? {}
  return SERVICE_KEYS.filter((key) => Boolean(data[key])).length
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback
}

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    entries.value = await fetchMyRewindEntries()
  } catch (err) {
    loadError.value = errorMessage(err, 'Failed to load your rewind entries.')
  } finally {
    loading.value = false
  }
}

await load()

async function generate() {
  generating.value = true
  generateError.value = ''
  try {
    const entry = await generateRewindEntry(generateYear.value)
    const index = entries.value.findIndex((e) => e.year === entry.year)
    if (index >= 0) entries.value[index] = entry
    else entries.value = [entry, ...entries.value]
    entries.value.sort((a, b) => b.year - a.year)
    toast.success(`${entry.year} Rewind is ready.`)
  } catch (err) {
    generateError.value = errorMessage(err, 'Generation failed. Try again in a moment.')
  } finally {
    generating.value = false
  }
}

async function changeVisibility(entry: RewindEntry, event: Event) {
  const select = event.target as HTMLSelectElement
  const visibility = select.value as RewindVisibility
  updating.value = entry.year
  try {
    const updated = await setRewindVisibility(entry.year, visibility)
    const index = entries.value.findIndex((e) => e.year === entry.year)
    if (index >= 0) entries.value[index] = updated
  } catch (err) {
    select.value = entry.visibility
    toast.error(errorMessage(err, 'Failed to update visibility.'))
  } finally {
    updating.value = null
  }
}

function shareUrl(code: string): string {
  if (import.meta.client) {
    return new URL(`/share/rewind/${code}`, window.location.origin).toString()
  }
  return `/share/rewind/${code}`
}

async function copyShare(entry: RewindEntry) {
  if (!entry.share_code) return
  try {
    await navigator.clipboard.writeText(shareUrl(entry.share_code))
    toast.success('Share link copied.')
  } catch {
    toast.error('Could not copy the share link.')
  }
}

// Single orchestrated GSAP entrance on mount
let cleanupGsap: (() => void) | null = null

onMounted(async () => {
  if (!import.meta.client || !indexRootRef.value) return
  const { default: gsap } = await import('gsap')
  const mm = gsap.matchMedia()
  const root = indexRootRef.value

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const ctx = gsap.context(() => {
      gsap.from('.rewind-index-hero', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
      })
      gsap.from('.rewind-volume-card', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        delay: 0.15,
        ease: 'power3.out',
      })
      gsap.to('.rewind-index-orrery .orrery-orbit-slow', {
        rotation: 360,
        duration: 85,
        repeat: -1,
        ease: 'none',
        svgOrigin: '180 180',
      })
      gsap.to('.rewind-index-orrery .orrery-orbit-rev', {
        rotation: -360,
        duration: 60,
        repeat: -1,
        ease: 'none',
        svgOrigin: '180 180',
      })
    }, root)

    return () => ctx.revert()
  })

  cleanupGsap = () => mm.revert()
})

onBeforeUnmount(() => {
  cleanupGsap?.()
})
</script>
