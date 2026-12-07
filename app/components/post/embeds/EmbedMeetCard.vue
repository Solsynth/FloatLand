<template>
  <div class="overflow-hidden rounded-card bg-base-300/60" @click.stop>
    <div class="flex items-start gap-3 p-4">
      <div
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"
      >
        <IconUsers class="h-5 w-5" />
      </div>

      <div class="min-w-0 flex-1 space-y-1">
        <div class="flex items-center gap-2">
          <span class="truncate text-sm font-semibold">
            {{ name || t("post.embed.meet") }}
          </span>
          <span
            v-if="statusLabel"
            class="shrink-0 rounded-chip bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary"
          >
            {{ statusLabel }}
          </span>
        </div>
        <p v-if="address" class="line-clamp-2 text-xs text-base-content/70">
          {{ address }}
        </p>
        <p class="text-xs text-base-content/60">
          {{ address ? t("post.embed.meetOpenHint") : t("post.embed.meetHint") }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IconUsers } from "#components";

const props = defineProps<{
  name?: string | null;
  address?: string | null;
  notes?: string | null;
  status?: string | null;
}>();

const { t } = useI18n();

const name = computed(() => props.name?.trim() || "");
const address = computed(() => props.address?.trim() || props.notes?.trim() || "");
const statusLabel = computed(() => {
  switch (props.status?.trim().toLowerCase()) {
    case "active":
      return t("post.embed.meetActive");
    case "completed":
      return t("post.embed.meetCompleted");
    case "cancelled":
    case "canceled":
      return t("post.embed.meetCancelled");
    case "expired":
      return t("post.embed.meetExpired");
    default:
      return "";
  }
});
</script>
