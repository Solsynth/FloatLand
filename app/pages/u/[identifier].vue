<template>
  <ConsolePanel flush>
    <LoadingSkeleton variant="feed" :rows="2" />
  </ConsolePanel>
</template>

<script setup lang="ts">
const route = useRoute()
const identifier = computed(() => String(route.params.identifier ?? ''))

await navigateTo(
  identifier.value ? `/accounts/${encodeURIComponent(identifier.value)}?tab=media` : '/',
  { replace: true },
)
</script>
