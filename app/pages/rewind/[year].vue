<template>
  <NuxtLayout name="app">
    <div class="mx-auto max-w-2xl space-y-5 p-4">
      <header class="flex flex-wrap items-center justify-between gap-2">
        <div class="space-y-1">
          <h1 class="text-2xl font-bold">{{ year }} Rewind</h1>
          <p v-if="entry" class="text-[13px] text-dim capitalize">
            {{ entry.visibility }}
            <span v-if="entry.share_code"> · <NuxtLink :to="`/share/rewind/${entry.share_code}`" class="hover:underline">share link</NuxtLink></span>
          </p>
        </div>
        <div class="flex items-center gap-1.5">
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
      </header>

      <div v-if="loading" class="plate p-6 flex items-center gap-2 text-sm text-dim">
        <IconLoader class="size-4 animate-spin" />
        <span>Loading...</span>
      </div>
      <div v-else-if="!entry" class="plate p-8 text-center text-sm text-dim space-y-3">
        <p>No rewind entry for {{ year }} yet.</p>
        <NuxtLink to="/rewind" class="btn btn-sm btn-primary">Generate it</NuxtLink>
      </div>
      <template v-else>
        <RewindDocument :entry="entry" />
        <section class="plate p-4 flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs text-dim">Visibility</span>
          <div class="flex items-center gap-1.5">
            <button
              v-for="level in REWIND_VISIBILITIES"
              :key="level"
              type="button"
              class="chip"
              :class="{ 'chip-active': level === entry.visibility }"
              :disabled="updating"
              @click="setVisibility(level)"
            >
              {{ level }}
            </button>
          </div>
        </section>
      </template>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { REWIND_VISIBILITIES, type RewindVisibility } from '~/types/rewind'

const route = useRoute()
const year = computed(() => {
  const parsed = Number(route.params.year)
  return Number.isInteger(parsed) && parsed >= 2000 && parsed <= 2100 ? parsed : new Date().getFullYear()
})
const years = [year.value, year.value - 1, year.value - 2]

const entry = ref(await fetchMyRewindEntry(year.value))
const loading = ref(false)
const updating = ref(false)

async function reload() {
  loading.value = true
  try {
    entry.value = await fetchMyRewindEntry(year.value)
  } finally {
    loading.value = false
  }
}

watch(year, reload)

async function setVisibility(visibility: RewindVisibility) {
  if (!entry.value) return
  updating.value = true
  try {
    const updated = await setRewindVisibility(year.value, visibility)
    if (updated) entry.value = updated
  } finally {
    updating.value = false
  }
}
</script>
