<template>
  <NuxtLayout name="app">
    <div v-if="loading" class="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-3 px-page py-16 text-center text-sm text-dim">
      <IconLoader class="size-5 animate-spin text-primary" />
      <span>{{ t('rewind.shareLoading') }}</span>
    </div>
    <div v-else-if="loadError" class="mx-auto max-w-lg px-page py-16">
      <div class="plate flex flex-col items-center gap-3 p-8 text-center">
        <h1 class="text-xl font-bold">{{ t('rewind.shareLoadFailedTitle') }}</h1>
        <p class="text-[13px] text-dim">{{ loadError }}</p>
        <button type="button" class="btn btn-sm" @click="load">{{ t('common.retry') }}</button>
      </div>
    </div>
    <div v-else-if="!entry" class="mx-auto max-w-lg px-page py-16">
      <div class="plate flex flex-col items-center gap-2 p-8 text-center">
        <IconGhost class="h-10 w-10 text-dim" />
        <h1 class="text-xl font-bold">{{ t('rewind.shareNotFoundTitle') }}</h1>
        <p class="text-[13px] text-dim">{{ t('rewind.shareNotFoundDesc') }}</p>
      </div>
    </div>
    <RewindDocument
      v-else
      :entry="entry"
      :subtitle="t('rewind.shareSubtitle')"
    />
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { RewindEntry } from '~/types/rewind'

const { t } = useI18n()
const route = useRoute()
const code = computed(() => String(route.params.code ?? ''))

const entry = ref<RewindEntry | null>(null)
const loading = ref(true)
const loadError = ref('')
let loadRequest = 0

async function load() {
  const request = ++loadRequest
  loading.value = true
  loadError.value = ''
  if (!code.value) {
    entry.value = null
    loading.value = false
    return
  }
  try {
    const result = await fetchSharedRewind(code.value)
    if (request !== loadRequest) return
    entry.value = result
  } catch (err) {
    if (request !== loadRequest) return
    entry.value = null
    loadError.value = err instanceof Error && err.message ? err.message : t('rewind.shareLoadFailed')
  } finally {
    if (request === loadRequest) loading.value = false
  }
}

await load()

watch(code, load)
</script>
