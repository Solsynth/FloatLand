<template>
  <NuxtLayout name="app">
    <div v-if="loading" class="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center gap-4 px-page py-16 text-center">
      <div class="relative grid h-24 w-24 place-items-center">
        <RewindOrrerySvg variant="compact" :seed="year" class="h-24 w-24 animate-spin [animation-duration:18s]" />
        <IconLoader class="size-5 animate-spin text-primary" />
      </div>
      <div class="space-y-1">
        <p class="text-base font-bold text-base-content">{{ t('rewind.yearLoadingTitle', { year }) }}</p>
        <p class="text-xs text-dim">{{ t('rewind.yearLoadingDesc') }}</p>
      </div>
    </div>

    <div v-else-if="loadError" class="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-page py-16 text-center">
      <div class="plate w-full space-y-4 p-8">
        <h1 class="text-xl font-bold">{{ t('rewind.yearLoadFailedTitle', { year }) }}</h1>
        <p class="text-sm text-dim">{{ loadError }}</p>
        <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
          <button type="button" class="btn btn-sm btn-primary" @click="reload">{{ t('common.retry') }}</button>
          <NuxtLink to="/rewind" class="btn btn-sm btn-ghost">{{ t('rewind.backToAll') }}</NuxtLink>
        </div>
      </div>
    </div>

    <div v-else-if="!entry" class="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-page py-16 text-center">
      <div class="relative w-full overflow-hidden rounded-sheet bg-raised p-9 space-y-4">
        <RewindOrrerySvg
          variant="compact"
          :seed="year"
          class="mx-auto h-36 w-36 opacity-80"
        />
        <div class="space-y-1.5">
          <h1 class="text-2xl font-extrabold tracking-tight">{{ t('rewind.notReadyTitle', { year }) }}</h1>
          <p class="text-sm leading-relaxed text-dim">
            {{ t('rewind.notReadyDesc', { year }) }}
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-2 pt-2">
          <NuxtLink to="/rewind" class="btn btn-sm btn-primary gap-1.5">
            <IconSparkles class="size-3.5" />
            <span>{{ t('rewind.createYear', { year }) }}</span>
          </NuxtLink>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-1.5 pt-2">
          <button
            v-for="y in years"
            :key="y"
            type="button"
            class="chip"
            :class="{ 'chip-active': y === year }"
            @click="navigateTo(`/rewind/${y}`)"
          >
            {{ y }}
          </button>
        </div>
      </div>
    </div>

    <RewindDocument v-else :entry="entry">
      <template #hero-top>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <NuxtLink
            to="/rewind"
            class="inline-flex items-center gap-1.5 rounded-chip bg-raised/85 px-3 py-1.5 text-xs font-semibold text-dim transition-colors hover:bg-raised-hover hover:text-base-content"
          >
            <IconArrowLeft class="size-3.5" />
            <span>{{ t('rewind.allYears') }}</span>
          </NuxtLink>

          <div class="flex flex-wrap items-center gap-1.5">
            <button
              v-for="y in years"
              :key="y"
              type="button"
              class="chip"
              :class="{ 'chip-active': y === year }"
              @click="navigateTo(`/rewind/${y}`)"
            >
              {{ y }}
            </button>
            <button
              v-if="entry.share_code"
              type="button"
              class="btn btn-xs btn-ghost gap-1.5"
              @click="copyShare"
            >
              <IconShare2 class="size-3.5" />
              <span>{{ t('rewind.share') }}</span>
            </button>
          </div>
        </div>
      </template>

      <template #epilogue-actions>
        <div class="space-y-4 rounded-card bg-base-200/80 p-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="space-y-0.5">
              <div class="text-sm font-bold text-base-content">{{ t('rewind.visibilityTitle') }}</div>
              <p class="text-xs text-dim">{{ visibilityDescription }}</p>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="level in REWIND_VISIBILITIES"
                :key="level"
                type="button"
                class="chip capitalize"
                :class="{ 'chip-active': level === entry.visibility }"
                :disabled="updating"
                @click="setVisibility(level)"
              >
                {{ visibilityLabel(level) }}
              </button>
            </div>
          </div>

          <div
            v-if="entry.share_code"
            class="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3.5"
          >
            <span class="mono-id truncate">{{ shareUrl(entry.share_code) }}</span>
            <div class="flex items-center gap-1.5">
              <button type="button" class="btn btn-xs btn-ghost gap-1" @click="copyShare">
                <IconCopy class="size-3.5" />
                <span>{{ t('rewind.copyLink') }}</span>
              </button>
              <NuxtLink :to="`/share/rewind/${entry.share_code}`" class="btn btn-xs btn-primary gap-1">
                <IconExternalLink class="size-3.5" />
                <span>{{ t('rewind.openShared') }}</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </template>
    </RewindDocument>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { REWIND_VISIBILITIES, type RewindEntry, type RewindVisibility } from '~/types/rewind'

const { t } = useI18n()
const toast = useAppToast()
const route = useRoute()
const year = computed(() => {
  const parsed = Number(route.params.year)
  return Number.isInteger(parsed) && parsed >= 2000 && parsed <= 2100 ? parsed : new Date().getFullYear()
})
const years = computed(() => [year.value, year.value - 1, year.value - 2])

const entry = ref<RewindEntry | null>(null)
const loading = ref(true)
const loadError = ref('')
const updating = ref(false)
let loadRequest = 0

const visibilityDescription = computed(() => {
  const v = entry.value?.visibility
  if (v === 'public') return t('rewind.visibility.publicDesc')
  if (v === 'unlisted') return t('rewind.visibility.unlistedDesc')
  return t('rewind.visibility.privateDesc')
})

function visibilityLabel(level: RewindVisibility): string {
  return t(`rewind.visibility.${level}`)
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback
}

async function reload() {
  const request = ++loadRequest
  const requestedYear = year.value
  loading.value = true
  loadError.value = ''
  try {
    const result = await fetchMyRewindEntry(requestedYear)
    if (request !== loadRequest) return
    entry.value = result
  } catch (err) {
    if (request !== loadRequest) return
    entry.value = null
    loadError.value = errorMessage(err, t('rewind.yearLoadFailed', { year: requestedYear }))
  } finally {
    if (request === loadRequest) loading.value = false
  }
}

await reload()

watch(year, reload)

async function setVisibility(visibility: RewindVisibility) {
  if (!entry.value) return
  const targetYear = year.value
  updating.value = true
  try {
    const updated = await setRewindVisibility(targetYear, visibility)
    if (year.value === targetYear && entry.value) entry.value = updated
    toast.success(t('rewind.visibilityToast', { visibility: visibilityLabel(visibility) }))
  } catch (err) {
    toast.error(errorMessage(err, t('rewind.updateVisibilityFailed')))
  } finally {
    updating.value = false
  }
}

function shareUrl(code: string): string {
  if (import.meta.client) {
    return new URL(`/share/rewind/${code}`, window.location.origin).toString()
  }
  return `/share/rewind/${code}`
}

async function copyShare() {
  if (!entry.value?.share_code) return
  try {
    await navigator.clipboard.writeText(shareUrl(entry.value.share_code))
    toast.success(t('rewind.copiedToast'))
  } catch {
    toast.error(t('rewind.copyFailed'))
  }
}
</script>
