<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  IconArrowDownWideNarrow,
  IconArrowUpNarrowWide,
  IconChevronLeft,
  IconChevronRight,
  IconPackage,
  IconRotateCw,
} from "#components";
import type { MarketplaceApp } from "~/types/marketplace";
import {
  fetchMarketplaceApps,
  getProductDescription,
  getProductName,
  getPublisherDisplayName,
  getReleasePublishedAt,
} from "~/utils/marketplace";
import { formatRelativeTime } from "~/utils/datetime";

const { t, locale } = useI18n();

useSeoMeta({
  title: () => t("catalog.title"),
  description: () => t("catalog.description"),
  ogTitle: () => t("catalog.title"),
  ogDescription: () => t("catalog.description"),
});

const apps = ref<MarketplaceApp[]>([]);
const total = ref(0);
const loading = ref(true);
const error = ref("");
const page = ref(0);
const pageSize = 20;

const sort = ref<"updated_at" | "name" | "created_at">("updated_at");
const order = ref<"desc" | "asc">("desc");

const sortOptions = computed(() => [
  { value: "updated_at" as const, label: t("catalog.sortUpdated") },
  { value: "name" as const, label: t("catalog.sortName") },
  { value: "created_at" as const, label: t("catalog.sortCreated") },
]);

const offset = computed(() => page.value * pageSize);
const lastPage = computed(() => Math.max(0, Math.ceil(total.value / pageSize) - 1));

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const result = await fetchMarketplaceApps({
      sort: sort.value,
      order: order.value,
      limit: pageSize,
      offset: offset.value,
    });
    apps.value = result.data ?? [];
    total.value = result.total ?? 0;
  } catch (caught) {
    error.value = caught instanceof Error ? caught.message : t("catalog.error");
  } finally {
    loading.value = false;
  }
}

function go(next: number) {
  page.value = Math.min(Math.max(0, next), lastPage.value);
  void load();
}

function toggleOrder() {
  order.value = order.value === "desc" ? "asc" : "desc";
}

watch([sort, order], () => {
  page.value = 0;
  void load();
});

function productName(app: MarketplaceApp): string {
  return getProductName(app.product, locale.value);
}

function productDescription(app: MarketplaceApp): string {
  return getProductDescription(app.product, locale.value);
}

function publisherName(app: MarketplaceApp): string {
  return getPublisherDisplayName(app.publisher);
}

function releaseTime(app: MarketplaceApp): string {
  const publishedAt = getReleasePublishedAt(app.latest);
  if (!publishedAt) return "";
  return formatRelativeTime(publishedAt);
}

onMounted(load);
</script>

<template>
  <NuxtLayout name="app">
    <div class="page-measure min-w-0">
      <PageHeader :title="t('catalog.title')" :description="t('catalog.description')">
        <template #actions>
          <span v-if="!loading && total > 0" class="mono-id">
            {{ t("catalog.total", { n: total }) }}
          </span>
        </template>
      </PageHeader>

      <!-- Unified sort & refresh bar -->
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div
          class="segmented segmented-sm scrollbar-none max-w-full overflow-x-auto"
          role="group"
          :aria-label="t('catalog.sort')"
        >
          <button
            v-for="opt in sortOptions"
            :key="opt.value"
            type="button"
            class="segmented-item"
            :class="sort === opt.value ? 'segmented-item-active' : ''"
            :aria-pressed="sort === opt.value"
            @click="sort = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="btn btn-xs h-7 gap-1.5 rounded-chip bg-base-200/75 px-2.5 text-2xs text-dim hover:bg-base-300 hover:text-base-content"
            :title="order === 'desc' ? t('catalog.descending') : t('catalog.ascending')"
            :aria-label="order === 'desc' ? t('catalog.descending') : t('catalog.ascending')"
            @click="toggleOrder"
          >
            <IconArrowDownWideNarrow v-if="order === 'desc'" class="size-3.5" aria-hidden="true" />
            <IconArrowUpNarrowWide v-else class="size-3.5" aria-hidden="true" />
            <span>{{ order === "desc" ? t("catalog.descending") : t("catalog.ascending") }}</span>
          </button>

          <button
            type="button"
            class="btn btn-quiet btn-xs h-7 px-2"
            :title="t('common.refresh')"
            :aria-label="t('common.refresh')"
            :disabled="loading"
            @click="load"
          >
            <IconRotateCw class="size-3.5" :class="{ 'animate-spin': loading }" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p v-if="error" class="note note-error mb-4">{{ error }}</p>

      <!-- Loading skeleton grid -->
      <div
        v-if="loading"
        class="grid grid-cols-1 gap-3 sm:grid-cols-2"
        aria-busy="true"
        :aria-label="t('common.loading')"
      >
        <div v-for="i in 6" :key="i" class="plate p-4">
          <div class="flex items-start gap-3">
            <span class="skeleton size-10 shrink-0 rounded-chip" aria-hidden="true" />
            <div class="min-w-0 flex-1 space-y-2 pt-0.5">
              <span class="skeleton h-3.5 w-32" aria-hidden="true" />
              <span class="skeleton h-2.5 w-20" aria-hidden="true" />
            </div>
          </div>
          <div class="mt-3.5 space-y-2">
            <span class="skeleton h-2.5 w-full" aria-hidden="true" />
            <span class="skeleton h-2.5 w-2/3" aria-hidden="true" />
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div
        v-else-if="!apps.length"
        class="plate flex flex-col items-center gap-2 px-6 py-14 text-center"
      >
        <div class="grid size-10 place-items-center rounded-chip bg-base-100/80">
          <IconPackage class="size-5 text-faint" aria-hidden="true" />
        </div>
        <p class="text-sm font-semibold text-base-content">{{ t("catalog.empty") }}</p>
        <p class="voice max-w-xs text-xs">{{ t("catalog.emptyBody") }}</p>
      </div>

      <!-- Catalog grid -->
      <template v-else>
        <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <li
            v-for="app in apps"
            :key="app.product.id"
            class="plate lift flex overflow-hidden transition-colors hover:bg-raised-hover"
          >
            <NuxtLink
              :to="`/marketplace/${app.product.slug || app.product.id}`"
              class="flex w-full flex-col p-4"
            >
              <div class="flex items-start gap-3">
                <AppMark :picture="app.product.icon" :name="productName(app)" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-bold text-base-content">
                    {{ productName(app) }}
                  </p>
                  <p class="truncate text-2xs text-faint">
                    {{ t("product.by", { publisher: publisherName(app) }) }}
                  </p>
                </div>
              </div>

              <p
                v-if="productDescription(app)"
                class="mt-3 line-clamp-2 text-xs leading-relaxed text-dim"
              >
                {{ productDescription(app) }}
              </p>

              <div class="mt-auto flex items-center justify-between gap-2 pt-3.5">
                <span
                  v-if="app.latest"
                  class="chip !bg-base-100 !px-2 !py-0.5 font-mono !text-[11px] text-base-content"
                >
                  {{ app.latest.version }}
                </span>
                <span v-else class="text-2xs text-faint">
                  {{ t("catalog.unreleased") }}
                </span>

                <span v-if="app.latest && releaseTime(app)" class="truncate text-2xs text-faint">
                  {{ t("catalog.published", { when: releaseTime(app) }) }}
                </span>
              </div>
            </NuxtLink>
          </li>
        </ul>

        <!-- Pagination -->
        <div
          v-if="total > pageSize"
          class="mt-5 flex items-center justify-between text-2xs text-faint"
        >
          <span class="mono-id">
            {{ Math.min(offset + 1, total) }}–{{ Math.min(offset + pageSize, total) }} / {{ total }}
          </span>
          <div class="flex items-center gap-1">
            <button
              type="button"
              class="btn btn-quiet btn-xs px-1.5"
              :aria-label="t('common.previous')"
              :title="t('common.previous')"
              :disabled="page === 0 || loading"
              @click="go(page - 1)"
            >
              <IconChevronLeft class="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="btn btn-quiet btn-xs px-1.5"
              :aria-label="t('common.next')"
              :title="t('common.next')"
              :disabled="page >= lastPage || loading"
              @click="go(page + 1)"
            >
              <IconChevronRight class="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </template>
    </div>
  </NuxtLayout>
</template>
