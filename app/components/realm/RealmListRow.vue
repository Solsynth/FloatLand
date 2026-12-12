<template>
  <NuxtLink
    :to="`/realms/${realm.slug}`"
    class="group flex items-center gap-3.5 rounded-card px-3.5 py-3 transition-colors hover:bg-base-200/70"
  >
    <div class="h-11 w-11 shrink-0 overflow-hidden rounded-card bg-base-300/70">
      <FileImage
        v-if="pictureUrl"
        :file="pictureUrl"
        :alt="realm.name"
        class="h-full w-full object-cover"
        loading="lazy"
      />
      <div
        v-else
        class="flex h-full w-full items-center justify-center bg-primary/20 text-sm font-bold text-primary"
      >
        {{ realm.name.charAt(0).toUpperCase() }}
      </div>
    </div>

    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="truncate text-[14px] font-bold text-base-content">
          {{ realm.name }}
        </span>
        <IconShieldCheck
          v-if="realm.verification"
          class="size-3.5 shrink-0 text-primary"
          :title="realm.verification.title || t('realms.verified')"
          aria-hidden="true"
        />
        <span
          v-if="!realm.isPublic"
          class="chip !py-0 text-[11px] text-warning"
        >
          <IconLock class="size-2.5" aria-hidden="true" />
          {{ t("realms.realmPrivate") }}
        </span>
        <span
          v-if="realm.boostLevel > 0"
          class="chip chip-active !py-0 text-[11px]"
        >
          <IconRocket class="size-2.5" aria-hidden="true" />
          {{ t("realms.lv", { level: realm.boostLevel }) }}
        </span>
      </div>
      <p
        v-if="realm.description"
        class="mt-0.5 truncate text-[12.5px] text-dim"
      >
        {{ realm.description }}
      </p>
      <p class="mono-id mt-0.5 truncate">
        @{{ realm.slug }}
      </p>
    </div>

    <IconChevronRight
      class="size-4 shrink-0 text-faint transition-colors group-hover:text-base-content"
      aria-hidden="true"
    />
  </NuxtLink>
</template>

<script setup lang="ts">
import type { Realm } from "~/types/realm";
import {
  IconLock,
  IconRocket,
  IconShieldCheck,
  IconChevronRight,
} from "#components";

const { t } = useI18n();

const props = defineProps<{
  realm: Realm;
}>();

const pictureUrl = computed(() => props.realm.picture ?? null);
</script>
