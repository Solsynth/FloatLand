<template>
  <div class="flex w-full flex-col gap-4">
    <!-- Publisher Card -->
    <div v-if="publisher" class="plate w-full overflow-hidden">
      <!-- Background Banner -->
      <div class="h-20 w-full bg-base-200">
        <FileImage
          v-if="backgroundUrl"
          :file="backgroundUrl"
            :alt="t('publisher.backgroundAlt', { name: displayName })"
          class="h-full w-full object-cover"
        />
      </div>

      <div class="px-4 pb-4 pt-0">
        <!-- Avatar and Name -->
        <div class="mb-3 flex items-start gap-3">
          <NuxtLink :to="`/publishers/${publisher.name}`" class="-mt-8 shrink-0">
            <div v-if="avatarUrl" class="avatar">
              <div class="h-16 w-16 rounded-full ring-4 ring-raised">
                <FileImage :file="avatarUrl" :alt="displayName" />
              </div>
            </div>
            <div v-else class="avatar avatar-placeholder">
              <div
                class="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-content ring-4 ring-raised"
              >
                {{ getInitials(displayName) }}
              </div>
            </div>
          </NuxtLink>
          <div class="min-w-0 flex-1 pt-2.5">
            <p class="truncate text-base font-bold text-base-content hover:underline">
              {{ displayName }}
            </p>
            <p class="mono-id truncate">
              @{{ publisher.name }}
            </p>
          </div>
        </div>

        <!-- Bio -->
        <!-- eslint-disable vue/no-v-html -->
        <div
          v-if="bioHtml"
          class="markdown markdown-compact mb-3 line-clamp-4 text-dim"
          v-html="bioHtml"
        />
        <!-- eslint-enable vue/no-v-html -->

        <!-- Verification Badge -->
        <div
          v-if="publisher.verification"
          class="mb-3 flex items-center gap-2 rounded-chip bg-primary/12 px-2.5 py-2 text-xs text-primary"
        >
          <IconShieldCheck class="size-4 shrink-0" />
          <span class="font-semibold">{{ publisher.verification.title }}</span>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-2">
          <NuxtLink
            :to="`/publishers/${publisher.name}`"
            class="btn btn-primary btn-sm flex-1"
          >
            {{ t('publisher.viewProfile') }}
          </NuxtLink>
          <button
            type="button"
            class="btn btn-sm btn-square bg-base-100 text-dim hover:bg-base-200 hover:text-base-content"
            @click="sharePublisher"
          >
            <IconShare2 class="size-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Publisher } from "~/types/post";
import { renderMarkdown } from "~/utils/markdown";

const props = defineProps<{
  publisher: Publisher | null;
}>();

const { t } = useI18n();
const displayName = computed(
  () => props.publisher?.nick || props.publisher?.name || t("common.unknown"),
);
const avatarUrl = computed(() => props.publisher?.picture ?? null);
const backgroundUrl = computed(() => props.publisher?.background ?? null);
const bioHtml = computed(() => {
  if (!props.publisher?.bio) return "";
  return renderMarkdown(props.publisher.bio);
});

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0]?.toUpperCase())
      .slice(0, 2)
      .join("") || "?"
  );
}

async function sharePublisher() {
  if (props.publisher?.name) {
    const url = `${window.location.origin}/${props.publisher.name}`;
    if (navigator.share) {
      await navigator.share({
        title: displayName.value,
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
    }
  }
}
</script>
