<template>
  <PulsarMediaShareView :id="mediaId" />
</template>

<script setup lang="ts">
const route = useRoute()
const mediaId = computed(() => String(route.params.id ?? ''))
</script>
