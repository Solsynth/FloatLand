<template>
  <aside
    :class="
      variant === 'bar'
        ? 'flex flex-col gap-3 bg-tint/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between'
        : 'rounded-card bg-tint/80 p-4'
    "
    role="status"
    aria-live="polite"
  >
    <div class="flex min-w-0 items-start gap-3">
      <span
        class="mt-0.5 grid size-8 shrink-0 place-items-center rounded-chip bg-success/15 text-success"
        aria-hidden="true"
      >
        <IconCheck class="size-4" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[13.5px] font-semibold text-base-content">
          {{ title }}
        </p>
        <p class="mt-0.5 text-[12.5px] leading-relaxed text-dim">
          {{ description }}
        </p>
      </div>
      <button
        v-if="dismissible && variant === 'card'"
        type="button"
        class="btn btn-quiet btn-xs btn-square shrink-0 text-faint hover:text-base-content"
        :title="t('common.close')"
        :aria-label="t('common.close')"
        @click="emit('dismiss')"
      >
        <IconX class="size-3.5" aria-hidden="true" />
      </button>
    </div>

    <div
      class="flex shrink-0 flex-wrap items-center gap-2"
      :class="variant === 'card' ? 'mt-3.5 pl-11' : ''"
    >
      <a
        v-if="appUrl"
        :href="appUrl"
        class="btn btn-primary btn-xs gap-1.5"
      >
        <IconSmartphone class="size-3.5" aria-hidden="true" />
        <span>{{ t("realms.openApp") }}</span>
      </a>
      <a
        :href="webUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-xs gap-1.5"
        :class="appUrl ? 'btn-quiet bg-base-200/80' : 'btn-primary'"
      >
        <IconGlobe class="size-3.5" aria-hidden="true" />
        <span>{{ t("realms.openWebApp") }}</span>
        <IconExternalLink class="size-3 opacity-80" aria-hidden="true" />
      </a>
      <a
        :href="downloadUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-quiet btn-xs gap-1.5 bg-base-200/80"
      >
        <IconSmartphone class="size-3.5" aria-hidden="true" />
        <span>{{ t("realms.downloadSolian") }}</span>
      </a>
      <slot name="actions" />
    </div>
  </aside>
</template>

<script setup lang="ts">
import {
  IconCheck,
  IconExternalLink,
  IconGlobe,
  IconSmartphone,
  IconX,
} from "#components";

const { t } = useI18n();

withDefaults(
  defineProps<{
    title: string;
    description: string;
    variant?: "card" | "bar";
    dismissible?: boolean;
    webUrl?: string;
    downloadUrl?: string;
    appUrl?: string;
  }>(),
  {
    variant: "card",
    dismissible: false,
    webUrl: "https://web.solian.app",
    downloadUrl: "https://solsynth.dev/products/solar-network",
    appUrl: undefined,
  },
);

const emit = defineEmits<{
  dismiss: [];
}>();
</script>
