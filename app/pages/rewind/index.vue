<template>
  <NuxtLayout name="app">
    <div class="mx-auto max-w-2xl space-y-5 p-4">
      <header class="space-y-1">
        <h1 class="text-2xl font-bold">Rewind</h1>
        <p class="text-[13px] text-dim">
          One entry per year, gathered from every Solar service. Entries are
          private until you share them.
        </p>
      </header>

      <!-- Generate -->
      <section class="plate p-4 space-y-3">
        <h2 class="text-sm font-semibold">Generate an entry</h2>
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
            <span>{{ generating ? 'Gathering...' : 'Generate' }}</span>
          </button>
        </div>
        <p v-if="generateError" class="text-xs text-error">{{ generateError }}</p>
      </section>

      <!-- Entries -->
      <div v-if="loading" class="plate p-6 flex items-center gap-2 text-sm text-dim">
        <IconLoader class="size-4 animate-spin" />
        <span>Loading your rewind entries...</span>
      </div>
      <div v-else-if="!entries.length" class="plate p-8 text-center text-sm text-dim">
        No rewind entries yet. Generate your first one above.
      </div>
      <section v-else class="space-y-3">
        <article v-for="entry in entries" :key="entry.id" class="plate p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <NuxtLink :to="`/rewind/${entry.year}`" class="text-base font-bold hover:underline">
              {{ entry.year }} Rewind
            </NuxtLink>
            <select
              class="select select-xs"
              :value="entry.visibility"
              :disabled="updating === entry.year"
              @change="changeVisibility(entry, $event)"
            >
              <option value="private">Private</option>
              <option value="unlisted">Unlisted</option>
              <option value="public">Public</option>
            </select>
          </div>
          <div v-if="entry.share_code" class="flex items-center gap-2 text-xs text-dim">
            <span class="mono-id truncate">{{ shareUrl(entry.share_code) }}</span>
            <button type="button" class="btn btn-xs btn-ghost gap-1" @click="copyShare(entry)">
              <IconCopy class="size-3" />
              Copy
            </button>
          </div>
        </article>
      </section>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { RewindEntry, RewindVisibility } from '~/types/rewind'

const currentYear = new Date().getFullYear()
const generatableYears = [currentYear, currentYear - 1, currentYear - 2]
const generateYear = ref(currentYear)

const entries = ref<RewindEntry[]>([])
const loading = ref(true)
const generating = ref(false)
const updating = ref<number | null>(null)
const generateError = ref('')

async function load() {
  loading.value = true
  try {
    entries.value = await fetchMyRewindEntries()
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
    if (!entry) {
      generateError.value = 'Generation failed. Try again in a moment.'
      return
    }
    const index = entries.value.findIndex((e) => e.year === entry.year)
    if (index >= 0) entries.value[index] = entry
    else entries.value = [entry, ...entries.value]
    entries.value.sort((a, b) => b.year - a.year)
  } finally {
    generating.value = false
  }
}

async function changeVisibility(entry: RewindEntry, event: Event) {
  const visibility = (event.target as HTMLSelectElement).value as RewindVisibility
  updating.value = entry.year
  try {
    const updated = await setRewindVisibility(entry.year, visibility)
    if (updated) {
      const index = entries.value.findIndex((e) => e.year === entry.year)
      if (index >= 0) entries.value[index] = updated
    }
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
  await navigator.clipboard.writeText(shareUrl(entry.share_code))
}
</script>
