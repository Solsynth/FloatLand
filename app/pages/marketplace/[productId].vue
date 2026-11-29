<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import {
  IconArrowLeft,
  IconDownload,
  IconExternalLink,
  IconLayers,
  IconFileText,
} from "#components";
import type {
  MarketplaceArtifact,
  MarketplaceChannel,
  MarketplaceRelease,
  ProductDetail,
} from "~/types/marketplace";
import {
  findBestDownload,
  formatTargetLabel,
  getArtifactDownloadUrl,
  getFileName,
  getChannelDisplayName,
  getProductDescription,
  getProductName,
  getPublisherDisplayName,
  getReleaseNotes,
  getReleasePublishedAt,
  getReleaseTitle,
  resolveProductBySlug,
  fetchProductChannels,
  type MatchOutcome,
} from "~/utils/marketplace";

const { t, locale } = useI18n();
const route = useRoute();

const detail = ref<ProductDetail | null>(null);
const channels = ref<MarketplaceChannel[]>([]);
const loading = ref(true);
const error = ref("");
const missing = ref(false);

const productId = computed(() => String(route.params.productId ?? ""));

const productName = computed(() =>
  detail.value ? getProductName(detail.value.product, locale.value) : "",
);

const description = computed(() =>
  detail.value ? getProductDescription(detail.value.product, locale.value) : "",
);

const publisherName = computed(() =>
  getPublisherDisplayName(detail.value?.publisher),
);

const hasBanner = computed(() =>
  Boolean(detail.value?.product.background?.id || detail.value?.product.background?.url),
);

const publishedChannels = computed(() =>
  channels.value.filter((channel) => channel.latest),
);

const allCandidateReleases = computed(() => {
  const list: MarketplaceRelease[] = [];
  if (detail.value?.latest) list.push(detail.value.latest);
  for (const ch of publishedChannels.value) {
    if (ch.latest) list.push(ch.latest);
  }
  return list;
});

const match = computed<MatchOutcome>(() => {
  return findBestDownload(
    detail.value?.latest,
    publishedChannels.value.map((c) => c.latest),
  );
});

const totalArtifactsCount = computed(() => {
  let count = 0;
  for (const r of allCandidateReleases.value) {
    count += r.artifacts?.length ?? 0;
  }
  return count;
});

const downloadButtonLabel = computed(() => {
  if (!match.value.artifact || !getArtifactDownloadUrl(match.value.artifact)) {
    return t("product.downloadUnavailable");
  }
  if (match.value.isExactMatch && match.value.platformLabel) {
    return t("product.downloadFor", { platform: match.value.platformLabel });
  }
  if (match.value.release?.version) {
    return t("product.downloadVersion", { version: match.value.release.version });
  }
  return t("product.download");
});

function channelLabel(channel: MarketplaceChannel): string {
  return getChannelDisplayName(channel, locale.value);
}

function releaseTitleText(release: MarketplaceRelease): string {
  return getReleaseTitle(release, locale.value);
}

function releaseNotesText(release: MarketplaceRelease): string {
  return getReleaseNotes(release, locale.value);
}

function targetLabel(platform?: string, arch?: string): string {
  return formatTargetLabel(platform, arch);
}

function artifactUrl(artifact: MarketplaceArtifact): string | undefined {
  return getArtifactDownloadUrl(artifact);
}

function artifactName(artifact: MarketplaceArtifact): string {
  return getFileName(artifact);
}

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 10);
}

function formatCount(value?: number): string {
  if (value === undefined || value === null) return "0";
  return new Intl.NumberFormat().format(value);
}

async function load() {
  if (!productId.value) return;
  loading.value = true;
  error.value = "";
  missing.value = false;
  try {
    const result = await resolveProductBySlug(productId.value);
    detail.value = result;
    const channelList = await fetchProductChannels(result.product.id);
    channels.value = channelList;
  } catch (caught: unknown) {
    const status = (caught as { status?: number })?.status;
    if (status === 404 || (caught as Error)?.message?.includes("404")) {
      missing.value = true;
    } else {
      error.value = caught instanceof Error ? caught.message : t("product.error");
    }
  } finally {
    loading.value = false;
  }
}

useSeoMeta({
  title: () => (productName.value ? `${productName.value} · ${t("catalog.title")}` : t("catalog.title")),
  description: () => description.value || t("catalog.description"),
  ogTitle: () => (productName.value ? `${productName.value} · ${t("catalog.title")}` : t("catalog.title")),
  ogDescription: () => description.value || t("catalog.description"),
});

watch(productId, () => void load());
onMounted(load);
</script>

<template>
  <NuxtLayout name="app">
    <div class="page-measure min-w-0">
      <!-- Back link -->
      <div class="mb-4">
        <NuxtLink to="/marketplace" class="btn btn-quiet btn-xs gap-1.5">
          <IconArrowLeft class="size-3.5" aria-hidden="true" />
          <span>{{ t("product.backToCatalog") }}</span>
        </NuxtLink>
      </div>

      <!-- Error State -->
      <p v-if="error" class="note note-error mb-4">{{ error }}</p>

      <!-- Missing / 404 State -->
      <div v-if="missing" class="plate flex flex-col items-center gap-3 px-6 py-14 text-center">
        <p class="voice">{{ t("product.notFound") }}</p>
        <NuxtLink to="/marketplace" class="btn btn-quiet btn-xs">
          {{ t("product.backToCatalog") }}
        </NuxtLink>
      </div>

      <!-- Loading State -->
      <div v-else-if="loading" class="space-y-4">
        <div class="plate p-6" aria-busy="true">
          <div class="flex items-start gap-4">
            <span class="skeleton size-14 shrink-0 rounded-chip" aria-hidden="true" />
            <div class="min-w-0 flex-1 space-y-2.5 pt-1">
              <span class="skeleton h-5 w-48" aria-hidden="true" />
              <span class="skeleton h-3 w-32" aria-hidden="true" />
            </div>
          </div>
          <div class="mt-5 space-y-2">
            <span class="skeleton h-3 w-full" aria-hidden="true" />
            <span class="skeleton h-3 w-3/4" aria-hidden="true" />
          </div>
        </div>
        <LoadingSkeleton :rows="3" variant="rows" />
      </div>

      <!-- Product Content -->
      <div v-else-if="detail" class="space-y-4">
        <!-- Product Hero Plate -->
        <section class="plate rise overflow-hidden">
          <div
            v-if="hasBanner"
            class="relative aspect-[16/6] max-h-60 w-full overflow-hidden bg-base-200"
          >
            <FileImage
              :file="detail.product.background"
              :alt="productName"
              class="size-full object-cover"
            />
          </div>

          <div class="p-5 sm:p-6">
            <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div class="flex min-w-0 flex-1 items-start gap-4">
                <AppMark
                  :picture="detail.product.icon"
                  :name="productName"
                  size="lg"
                  class="shrink-0 bg-base-100"
                  :class="hasBanner ? '-mt-10 ring-4 ring-raised' : ''"
                />
                <div class="min-w-0 flex-1">
                  <h1 class="title text-xl text-base-content sm:text-2xl">
                    {{ productName }}
                  </h1>
                  <p class="mt-1 flex flex-wrap items-center gap-x-1.5 text-2xs text-faint">
                    <NuxtLink
                      v-if="detail.publisher?.name"
                      :to="`/publishers/${detail.publisher.name}`"
                      class="transition-colors hover:text-base-content hover:underline"
                    >
                      {{ t("product.by", { publisher: publisherName }) }}
                    </NuxtLink>
                    <span v-else>{{ t("product.by", { publisher: publisherName }) }}</span>
                    <span class="text-line">·</span>
                    <span class="mono-id">{{ detail.product.slug }}</span>
                  </p>
                </div>
              </div>

              <!-- Auto-matched Download CTA -->
              <div class="flex shrink-0 flex-col items-stretch gap-1.5 sm:items-end">
                <a
                  v-if="match.artifact && artifactUrl(match.artifact)"
                  :href="artifactUrl(match.artifact)"
                  :download="artifactName(match.artifact)"
                  class="btn btn-primary btn-sm gap-2 px-4"
                >
                  <IconDownload class="size-4" aria-hidden="true" />
                  <span>{{ downloadButtonLabel }}</span>
                </a>
                <button
                  v-else
                  type="button"
                  disabled
                  class="btn btn-primary btn-sm btn-disabled gap-2 px-4"
                >
                  <IconDownload class="size-4" aria-hidden="true" />
                  <span>{{ t("product.downloadUnavailable") }}</span>
                </button>

                <div
                  v-if="match.artifact || match.release"
                  class="flex flex-wrap items-center gap-1.5 text-2xs text-faint sm:justify-end"
                >
                  <span
                    v-if="match.release?.version"
                    class="chip !bg-base-100 !px-2 !py-0.5 font-mono !text-[11px] text-dim"
                  >
                    {{ match.release.version }}
                  </span>
                  <span
                    v-if="match.targetLabel"
                    class="chip !bg-base-100 !px-2 !py-0.5 font-mono !text-[11px] text-dim"
                  >
                    {{ match.targetLabel }}
                  </span>
                  <a
                    v-if="totalArtifactsCount > 1"
                    href="#channels"
                    class="link-quiet text-2xs"
                  >
                    {{ t("product.otherPlatforms") }}
                  </a>
                </div>
              </div>
            </div>

            <p class="voice mt-4 text-[13.5px]">
              {{ description || t("product.noDescription") }}
            </p>
          </div>
        </section>

        <!-- Previews strip -->
        <section v-if="detail.product.previews?.length" class="plate p-4 sm:p-5">
          <div class="scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
            <div
              v-for="preview in detail.product.previews"
              :key="preview.id || preview.url"
              class="h-44 w-72 shrink-0 snap-start overflow-hidden rounded-chip bg-base-100/80"
            >
              <FileImage :file="preview" :alt="preview.name ?? ''" class="size-full object-cover" />
            </div>
          </div>
        </section>

        <!-- Channels & Releases -->
        <section id="channels" class="plate p-4 sm:p-5">
          <div class="mb-3 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <IconLayers class="size-4 text-primary" aria-hidden="true" />
              <h2 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">
                {{ t("product.channels") }}
              </h2>
            </div>
            <span class="mono-id">{{ t("product.targets", { n: channels.length }) }}</span>
          </div>

          <p
            v-if="!publishedChannels.length"
            class="rounded-chip bg-base-100/75 px-4 py-6 text-center text-xs text-faint"
          >
            {{ t("product.noReleases") }}
          </p>

          <ul v-else class="space-y-2">
            <li
              v-for="channel in publishedChannels"
              :key="channel.id"
              class="rounded-chip bg-base-100/75 p-3.5"
            >
              <div class="flex items-baseline justify-between gap-3">
                <p class="min-w-0 truncate text-xs font-semibold text-base-content">
                  {{ channelLabel(channel) }}
                  <span
                    v-if="channel.name !== channelLabel(channel)"
                    class="ml-1.5 font-mono text-2xs font-normal text-faint"
                  >
                    {{ channel.name }}
                  </span>
                </p>
                <span v-if="channel.latest" class="shrink-0 font-mono text-xs text-dim">
                  {{ channel.latest.version }}
                </span>
              </div>
              <p v-if="channel.latest" class="mt-0.5 text-2xs text-faint">
                {{ releaseTitleText(channel.latest) }}
                <span class="mx-1 text-line">·</span>
                {{ formatDate(getReleasePublishedAt(channel.latest)) }}
              </p>
              <div v-if="channel.latest?.artifacts?.length" class="mt-2.5 flex flex-wrap items-center gap-1.5">
                <a
                  v-for="artifact in channel.latest.artifacts"
                  :key="artifact.id"
                  :href="artifactUrl(artifact)"
                  :download="artifactName(artifact)"
                  class="chip !bg-raised !px-2.5 !py-1 !text-[11px] transition-colors"
                  :class="[
                    artifact.expired ? 'text-faint line-through' : '',
                    artifact.id === match.artifact?.id ? '!bg-primary/15 font-semibold !text-primary' : '',
                  ]"
                  :title="artifactName(artifact)"
                >
                  {{ targetLabel(artifact.platform, artifact.architecture) }}
                </a>
              </div>
            </li>
          </ul>
        </section>

        <!-- Release Notes -->
        <section v-if="detail.latest" class="plate p-4 sm:p-5">
          <div class="mb-3 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <IconFileText class="size-4 text-primary" aria-hidden="true" />
              <h2 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">
                {{ t("product.notes") }}
              </h2>
            </div>
            <span class="mono-id truncate">{{ releaseTitleText(detail.latest) }}</span>
          </div>

          <p class="whitespace-pre-line text-xs leading-relaxed text-dim sm:text-[13.5px]">
            {{ releaseNotesText(detail.latest) || t("product.noReleases") }}
          </p>

          <ul v-if="detail.latest.artifacts?.length" class="mt-4 space-y-1.5">
            <li
              v-for="artifact in detail.latest.artifacts"
              :key="artifact.id"
              class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-chip px-3 py-2 text-2xs"
              :class="artifact.id === match.artifact?.id ? 'bg-primary/10' : 'bg-base-100/75'"
            >
              <span class="w-28 shrink-0 font-mono text-dim">
                {{ targetLabel(artifact.platform, artifact.architecture) }}
              </span>
              <span class="min-w-0 flex-1 truncate font-mono text-faint" :title="artifactName(artifact)">
                {{ artifactName(artifact) }}
              </span>
              <a
                v-if="artifactUrl(artifact)"
                :href="artifactUrl(artifact)"
                class="btn btn-quiet btn-xs px-1.5"
                :title="artifactName(artifact)"
                :download="artifactName(artifact)"
              >
                <IconDownload class="size-3.5" aria-hidden="true" />
              </a>
              <span v-else class="text-faint">{{ t("product.expired") }}</span>
            </li>
          </ul>

          <p class="mono-id mt-3">
            {{ t("product.downloads") }}: {{ formatCount(detail.latest.downloadCount ?? detail.latest.download_count) }}
          </p>
        </section>

        <!-- Publisher link -->
        <div v-if="detail.publisher?.name" class="pt-1">
          <NuxtLink
            :to="`/publishers/${detail.publisher.name}`"
            class="btn btn-quiet btn-xs gap-1.5"
          >
            <span>{{ publisherName }}</span>
            <IconExternalLink class="size-3" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>
