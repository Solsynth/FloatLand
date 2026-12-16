<template>
  <NuxtLayout name="app">
    <div class="mx-auto max-w-2xl space-y-5 p-4">
      <div v-if="loading" class="plate p-6 flex items-center gap-2 text-sm text-dim">
        <IconLoader class="size-4 animate-spin" />
        <span>Loading rewind...</span>
      </div>
      <div v-else-if="!entry" class="plate flex flex-col items-center gap-2 p-8 text-center">
        <IconGhost class="text-dim w-10 h-10" />
        <h1 class="text-xl font-bold">Rewind not found</h1>
        <p class="text-[13px] text-dim">This rewind link is invalid or no longer shared.</p>
      </div>
      <template v-else>
        <header class="space-y-1">
          <h1 class="text-2xl font-bold">{{ entry.year }} Rewind</h1>
          <p class="text-[13px] text-dim">A year across the Solar network.</p>
        </header>
        <RewindDocument :entry="entry" />
      </template>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const route = useRoute()
const code = computed(() => String(route.params.code ?? ''))

const entry = ref(await fetchSharedRewind(code.value))
const loading = ref(false)
</script>
