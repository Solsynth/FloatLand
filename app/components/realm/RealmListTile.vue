<template>
  <NuxtLink
    :to="`/realms/${realm.slug}`"
    class="group flex flex-col overflow-hidden rounded-card bg-base-200/60 transition-colors hover:bg-base-200"
  >
    <!-- Banner + overlapping emblem -->
    <div class="relative aspect-[16/7] w-full overflow-hidden bg-base-300/60">
      <FileImage
        v-if="backgroundUrl"
        :file="backgroundUrl"
        :alt="`${realm.name} background`"
        class="h-full w-full object-cover"
        loading="lazy"
      />
      <div
        v-else
        class="h-full w-full bg-gradient-to-br from-primary/15 via-base-200 to-base-300/80"
      />
      <div
        class="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/35 to-transparent"
      />
      <div class="absolute right-3 top-3 flex items-center gap-1.5">
        <span
          v-if="realm.verification"
          class="inline-flex items-center gap-1 rounded-full bg-base-100/85 px-2 py-0.5 text-[11px] font-semibold text-primary backdrop-blur-sm"
          :title="realm.verification.title || t('realms.verified')"
        >
          <IconShieldCheck class="size-3" aria-hidden="true" />
          {{ t("realms.verified") }}
        </span>
        <span
          v-if="!realm.isPublic"
          class="inline-flex items-center gap-1 rounded-full bg-base-100/85 px-2 py-0.5 text-[11px] font-medium text-warning backdrop-blur-sm"
        >
          <IconLock class="size-3" aria-hidden="true" />
          {{ t("realms.realmPrivate") }}
        </span>
      </div>
    </div>

    <!-- Body -->
    <div class="relative flex flex-1 flex-col px-4 pb-4 pt-0">
      <div class="mb-2.5 flex items-start justify-between gap-2">
        <div
          class="-mt-7 h-14 w-14 shrink-0 overflow-hidden rounded-card bg-base-300 ring-4 ring-base-200/90 transition-colors group-hover:ring-base-200"
        >
          <FileImage
            v-if="pictureUrl"
            :file="pictureUrl"
            :alt="realm.name"
            class="h-full w-full object-cover"
            loading="lazy"
          />
          <div
            v-else
            class="flex h-full w-full items-center justify-center bg-primary/20 text-base font-bold text-primary"
          >
            {{ initials }}
          </div>
        </div>

        <span
          v-if="realm.boostLevel > 0"
          class="mt-2 inline-flex items-center gap-1 rounded-chip bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary"
        >
          <IconRocket class="size-3" aria-hidden="true" />
          {{ t("realms.lv", { level: realm.boostLevel }) }}
        </span>
      </div>

      <div class="min-w-0 flex-1">
        <h3 class="truncate text-[15px] font-bold text-base-content">
          {{ realm.name }}
        </h3>
        <p class="mono-id mt-0.5 truncate">@{{ realm.slug }}</p>
        <p
          v-if="realm.description"
          class="mt-2 line-clamp-2 text-[13px] leading-relaxed text-dim"
        >
          {{ realm.description }}
        </p>
        <p v-else class="mt-2 text-[12.5px] text-faint">
          {{ t("realms.noDescription") }}
        </p>
      </div>

      <div class="mt-3.5 flex items-center gap-2 pt-2 text-[11.5px] text-faint">
        <span class="inline-flex items-center gap-1">
          <IconUsers v-if="realm.isCommunity" class="size-3" aria-hidden="true" />
          <IconBuilding2 v-else class="size-3" aria-hidden="true" />
          {{ realm.isCommunity ? t("realms.community") : t("realms.organization") }}
        </span>
        <span v-if="realm.isPublic" class="inline-flex items-center gap-1 text-success">
          <IconGlobe class="size-3" aria-hidden="true" />
          {{ t("realms.realmPublic") }}
        </span>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { Realm } from "~/types/realm";
import {
  IconLock,
  IconRocket,
  IconShieldCheck,
  IconUsers,
  IconBuilding2,
  IconGlobe,
} from "#components";

const { t } = useI18n();

const props = defineProps<{
  realm: Realm;
}>();

const pictureUrl = computed(() => props.realm.picture ?? null);
const backgroundUrl = computed(() => props.realm.background ?? null);

const initials = computed(() => {
  const parts = props.realm.name.trim().split(/\s+/).filter(Boolean);
  return parts.map((p) => p[0]?.toUpperCase()).slice(0, 2).join("") || "?";
});
</script>
