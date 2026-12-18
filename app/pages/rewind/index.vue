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
            <span>{{ t('rewind.kicker') }}</span>
          </div>
          <h1 class="text-3xl font-extrabold tracking-tight text-base-content sm:text-5xl">
            {{ t('rewind.title') }}
          </h1>
          <p class="text-sm leading-relaxed text-dim sm:text-[15px]">
            {{ t('rewind.intro') }}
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
                <span>{{ t(generating ? 'rewind.creating' : hasGeneratedYear ? 'rewind.refresh' : 'rewind.create', { year: generateYear }) }}</span>
              </button>
            </div>
            <p v-if="generateError" class="text-xs text-error">{{ generateError }}</p>
            <p v-else-if="hasGeneratedYear" class="text-xs text-dim">
              {{ t('rewind.refreshHint', { year: generateYear }) }}
            </p>
          </div>
        </div>
      </header>

      <!-- Entries Shelf -->
      <section class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-base font-bold text-base-content">{{ t('rewind.yourYears') }}</h2>
          <span v-if="entries.length" class="font-mono text-xs text-faint">
            {{ t(entries.length === 1 ? 'rewind.year' : 'rewind.years', { count: entries.length }) }}
          </span>
        </div>

        <div v-if="loading" class="plate flex items-center gap-3 p-7 text-sm text-dim">
          <IconLoader class="size-4 animate-spin text-primary" />
          <span>{{ t('rewind.loadingYears') }}</span>
        </div>

        <div v-else-if="loadError" class="plate space-y-3 p-9 text-center text-sm text-dim">
          <p>{{ loadError }}</p>
          <button type="button" class="btn btn-sm" @click="load">{{ t('common.retry') }}</button>
        </div>

        <div v-else-if="!entries.length" class="plate space-y-3 p-10 text-center">
          <RewindChapterMotif motif="prologue" class="mx-auto h-28 w-28 opacity-75" />
          <p class="text-base font-bold text-base-content">{{ t('rewind.noYearsTitle') }}</p>
          <p class="mx-auto max-w-sm text-sm text-dim">
            {{ t('rewind.noYearsDesc') }}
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
                    {{ t(serviceCount(entry) === 1 ? 'rewind.chapterOne' : 'rewind.chapterMany', { count: serviceCount(entry) }) }}
                  </div>
                </NuxtLink>

                <select
                  class="select select-xs"
                  :value="entry.visibility"
                  :disabled="updating === entry.year"
                  :aria-label="t('rewind.visibilityAria', { year: entry.year })"
                  @change="changeVisibility(entry, $event)"
                >
                  <option value="private">{{ t('rewind.visibility.private') }}</option>
                  <option value="unlisted">{{ t('rewind.visibility.unlisted') }}</option>
                  <option value="public">{{ t('rewind.visibility.public') }}</option>
                </select>
              </div>

              <p
                v-if="entry.data?.summaries?.overall"
                class="line-clamp-3 text-[13px] leading-relaxed text-dim"
              >
                {{ entry.data.summaries.overall }}
              </p>
              <p v-else class="text-[13px] leading-relaxed text-faint">
                {{ t('rewind.cardFallback', { year: entry.year }) }}
              </p>
            </div>

            <div class="relative z-10 mt-6 space-y-3">
              <div class="flex flex-wrap items-center gap-2">
                <NuxtLink :to="`/rewind/${entry.year}`" class="btn btn-sm btn-primary gap-1.5">
                  <IconBookOpen class="size-3.5" />
                  <span>{{ t('rewind.openYear') }}</span>
                </NuxtLink>
                <button
                  v-if="entry.share_code"
                  type="button"
                  class="btn btn-sm btn-ghost gap-1.5"
                  @click="copyShare(entry)"
                >
                  <IconCopy class="size-3.5" />
                  <span>{{ t('rewind.copyLink') }}</span>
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

const { t } = useI18n()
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
    loadError.value = errorMessage(err, t('rewind.loadYearsFailed'))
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
    toast.success(t('rewind.readyToast', { year: entry.year }))
  } catch (err) {
    generateError.value = errorMessage(err, t('rewind.createFailed'))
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
    toast.error(errorMessage(err, t('rewind.updateVisibilityFailed')))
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
    toast.success(t('rewind.copiedToast'))
  } catch {
    toast.error(t('rewind.copyFailed'))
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
