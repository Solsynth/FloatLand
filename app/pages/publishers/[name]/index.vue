<template>
  <NuxtLayout name="app">
    <ConsolePanel v-if="status === 'pending'" flush>
      <LoadingSkeleton variant="feed" :rows="3" />
    </ConsolePanel>

    <!-- Not Found State -->
    <div v-else-if="notFound" class="mx-auto max-w-2xl p-6">
      <div class="plate flex flex-col items-center gap-2 p-8 text-center">
          <IconUserX class="text-dim w-10 h-10" />
          <h1 class="text-xl font-bold">{{ t('publisher.notFound') }}</h1>
          <p class="voice text-[13px]">
            {{ t('publisher.notFoundDesc') }}
          </p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="mx-auto max-w-2xl p-6">
      <div class="alert alert-error">
        <span>{{ error }}</span>
      </div>
    </div>

    <!-- Publisher Profile -->
    <div v-else-if="publisher" class="mx-auto min-w-0">
      <!-- Profile Hero Plate -->
      <section class="plate overflow-hidden">
        <div
          class="h-32 w-full overflow-hidden bg-base-200 sm:h-44"
        >
          <FileImage
            v-if="backgroundUrl"
            :file="backgroundUrl"
            :alt="t('publisher.backgroundAlt', { name: displayName })"
            class="h-full w-full object-cover"
          />
        </div>
        <div
          class="flex flex-col gap-4 px-4 pb-5 pt-0 sm:flex-row sm:items-start sm:gap-5 sm:px-6"
        >
          <div class="shrink-0">
            <div v-if="avatarUrl" class="avatar">
              <div
                class="-mt-11 h-20 w-20 rounded-full bg-base-300 ring-4 ring-raised sm:-mt-12 sm:h-24 sm:w-24"
              >
                <FileImage :file="avatarUrl" :alt="displayName" />
              </div>
            </div>
            <div v-else class="avatar avatar-placeholder">
              <div
                class="-mt-11 grid h-20 w-20 place-items-center rounded-full bg-base-300 text-dim ring-4 ring-raised sm:-mt-12 sm:h-24 sm:w-24"
              >
                <span class="text-lg font-semibold">
                  {{ getInitials(displayName) }}
                </span>
              </div>
            </div>
          </div>

          <div class="min-w-0 flex-1 sm:pt-3.5">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="min-w-0 max-w-full">
                <AccountName
                  v-if="publisher.account"
                  :account="publisher.account"
                  :text-override="displayName"
                  size="xl"
                  class="max-w-full"
                />
                <span v-else class="title truncate text-xl text-base-content sm:text-2xl">
                  {{ displayName }}
                </span>
              </h1>
              <span
                v-if="publisher.verification"
                class="chip chip-active !px-2.5 !py-0.5 gap-1"
              >
                <IconShieldCheck class="size-3" />
                {{ publisher.verification.title || t('publisher.verified') }}
              </span>
            </div>
            <p class="mono-id mt-0.5 truncate">
              @{{ publisher.name }}
            </p>
            <!-- Account link for personal publishers -->
            <div v-if="publisher.type === 0 && publisher.account" class="mt-2">
              <NuxtLink
                :to="`/@${publisher.account.name}`"
                class="chip !bg-base-100 !px-2.5 !py-1 text-2xs hover:!bg-base-200"
              >
                <IconUser class="size-3 text-primary" />
                <span>{{ t('publisher.belongsTo', { name: publisher.account.name }) }}</span>
              </NuxtLink>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex shrink-0 flex-wrap items-center gap-1.5 sm:ml-auto sm:pt-3.5">
            <!-- Subscribe/Unsubscribe -->
            <template v-if="isAuthenticated && !isOwnPublisher">
              <button
                v-if="subStatus?.status === 'none' || !subStatus"
                type="button"
                class="btn btn-primary btn-sm gap-1.5"
                :disabled="isSubscribing"
                @click="subscribe"
              >
                <IconLoader v-if="isSubscribing" class="size-3.5 animate-spin" />
                <IconPlusCircle v-else class="size-3.5" />
                {{ t('publisher.subscribe') }}
              </button>
              <button
                v-else-if="subStatus?.isPending"
                type="button"
                class="btn btn-sm gap-1.5 bg-base-100 text-dim hover:bg-base-200"
                :disabled="isSubscribing"
                @click="unsubscribe"
              >
                <IconLoader v-if="isSubscribing" class="size-3.5 animate-spin" />
                <IconHourglass v-else class="size-3.5" />
                {{ t('publisher.pending') }}
              </button>
              <template v-else>
                <button
                  type="button"
                  class="btn btn-sm gap-1.5 bg-base-100 text-base-content hover:bg-base-200"
                  :disabled="isSubscribing"
                  @click="unsubscribe"
                >
                  <IconLoader
                    v-if="isSubscribing"
                    class="size-3.5 animate-spin"
                  />
                  <IconCheckCircle v-else class="size-3.5 text-primary" />
                  {{ t('publisher.subscribed') }}
                </button>
                <button
                  type="button"
                  class="btn btn-sm btn-square bg-base-100 hover:bg-base-200"
                  :class="
                    subStatus?.subscription?.notify
                      ? 'text-primary'
                      : 'text-faint'
                  "
                  :title="
                    subStatus?.subscription?.notify
                      ? t('publisher.notifyOn')
                      : t('publisher.notifyOff')
                  "
                  :aria-label="
                    subStatus?.subscription?.notify
                      ? t('publisher.notifyOn')
                      : t('publisher.notifyOff')
                  "
                  @click="toggleNotify"
                >
                  <IconBell
                    v-if="subStatus?.subscription?.notify"
                    class="size-4"
                  />
                  <IconBellOff v-else class="size-4" />
                </button>
              </template>
            </template>

            <button
              type="button"
              class="btn btn-sm btn-square bg-base-100 text-dim hover:bg-base-200 hover:text-base-content"
              :aria-label="t('publisher.shareAria')"
              @click="shareProfile"
            >
              <IconShare2 class="size-3.5" />
            </button>
          </div>
        </div>
      </section>

      <!-- Content Grid -->
      <div class="mt-5 grid items-start gap-5 lg:grid-cols-3">
        <!-- Left Column - Main Content -->
        <div class="min-w-0 space-y-4 lg:col-span-2">
          <!-- Bio Section -->
          <div v-if="bioHtml" class="plate p-4 sm:p-5">
            <h2 class="eyebrow mb-2">
              {{ t('publisher.bio') }}
            </h2>
            <!-- eslint-disable vue/no-v-html -->
            <div
              class="markdown markdown-compact"
              v-html="bioHtml"
              @click="handleMarkdownClick"
            />
            <!-- eslint-enable vue/no-v-html -->
          </div>

          <!-- Pinned Posts -->
          <PinnedPostsCarousel
            :posts="pinnedPosts"
            @boost="handleBoost"
            @share="handleShare"
            @reply="handleReply"
          />

          <!-- Collections -->
          <section
            v-if="collections.length > 0"
            aria-labelledby="publisher-collections-title"
            class="plate overflow-hidden"
          >
            <div class="flex flex-wrap items-end justify-between gap-3 px-5 pt-4 pb-2">
              <div>
                <p class="eyebrow">
                  {{ t('publisher.collections') }}
                </p>
                <h2 id="publisher-collections-title" class="title mt-1 text-base text-base-content">
                  {{ t('publisher.collectionsTitle') }}
                </h2>
              </div>
              <span class="text-2xs text-faint">{{ t('publisher.collectionsHint') }}</span>
            </div>
            <div class="grid gap-3 p-4 sm:grid-cols-2">
              <CollectionCard
                v-for="collection in collections"
                :key="collection.slug"
                :collection="collection"
                @select="openCollection"
              />
            </div>
          </section>

          <!-- Posts Section with Filters -->
          <section aria-labelledby="publisher-feed-title" class="space-y-3">
            <div class="plate overflow-hidden p-4 sm:p-5">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div role="tablist" :aria-label="t('publisher.contentTypeAria')" class="segmented">
                  <button
                    type="button"
                    role="tab"
                    :aria-selected="contentType === 'all'"
                    class="segmented-item"
                    :class="contentType === 'all' ? 'segmented-item-active' : ''"
                    @click="setContentType('all')"
                  >
                    {{ t('publisher.all') }}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    :aria-selected="contentType === 'posts'"
                    class="segmented-item"
                    :class="contentType === 'posts' ? 'segmented-item-active' : ''"
                    @click="setContentType('posts')"
                  >
                    {{ t('publisher.posts') }}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    :aria-selected="contentType === 'articles'"
                    class="segmented-item"
                    :class="contentType === 'articles' ? 'segmented-item-active' : ''"
                    @click="setContentType('articles')"
                  >
                    {{ t('publisher.articles') }}
                  </button>
                </div>

                <div class="flex items-center gap-2 text-2xs text-faint">
                  <span v-if="isRefreshing" class="inline-flex items-center gap-1.5">
                    <IconLoader class="size-3.5 animate-spin" aria-hidden="true" />
                    {{ t('publisher.refreshing') }}
                  </span>
                  <span class="mono-id" aria-live="polite">{{ t('publisher.shown', { count: posts.length }) }}</span>
                </div>
              </div>

              <!-- Filter Controls -->
              <div class="mt-3 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  class="btn btn-xs h-7 rounded-chip bg-base-100 px-2.5 text-2xs"
                  :class="includeReplies === true ? 'bg-primary/15 text-primary' : 'text-dim hover:text-base-content'"
                  :aria-pressed="includeReplies === true"
                  @click="cycleRepliesFilter"
                >
                  <IconMessageCircle class="size-3.5" aria-hidden="true" />
                  <span>{{ t(includeReplies === null ? 'publisher.repliesAuto' : includeReplies ? 'publisher.repliesOn' : 'publisher.repliesOff') }}</span>
                </button>
                <button
                  type="button"
                  class="btn btn-xs h-7 rounded-chip bg-base-100 px-2.5 text-2xs"
                  :class="mediaOnly ? 'bg-primary/15 text-primary' : 'text-dim hover:text-base-content'"
                  :aria-pressed="mediaOnly"
                  @click="toggleMediaOnly"
                >
                  <IconImage class="size-3.5" aria-hidden="true" />
                  <span>{{ t(mediaOnly ? 'publisher.mediaOnlyOn' : 'publisher.mediaOnlyOff') }}</span>
                </button>
                <button
                  type="button"
                  class="btn btn-xs h-7 rounded-chip bg-base-100 px-2.5 text-2xs text-dim hover:text-base-content"
                  :aria-pressed="!orderDesc"
                  @click="toggleOrder"
                >
                  <IconArrowDownUp class="size-3.5" aria-hidden="true" />
                  <span>{{ orderDesc ? t('publisher.newest') : t('publisher.oldest') }}</span>
                </button>

                <form class="ml-auto flex min-w-44 flex-1 items-center gap-1.5 sm:max-w-xs" @submit.prevent="reloadWithFilters">
                  <input
                    v-model="query"
                    type="search"
                    class="input input-xs h-7 w-full bg-base-100 text-xs"
                    :placeholder="t('publisher.searchPlaceholder')"
                    :aria-label="t('publisher.searchPlaceholder')"
                  >
                  <button type="submit" class="btn btn-primary btn-xs h-7 px-2" :aria-label="t('publisher.searchPlaceholder')">
                    <IconSearch class="size-3.5" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </div>

            <!-- Error -->
            <div v-if="error" class="note note-error" role="alert">
              <span>{{ error }}</span>
            </div>

            <!-- Posts List -->
            <div
              v-if="posts.length > 0"
              class="feed-stack transition-opacity"
              :class="isRefreshing ? 'opacity-60' : 'opacity-100'"
            >
              <PostCard
                v-for="post in posts"
                :key="post.id"
                :post="post"
                variant="feed"
                @boost="handleBoost"
                @share="handleShare"
                @reply="handleReply"
              />
            </div>

            <!-- Load More -->
            <div v-if="posts.length > 0" class="flex flex-col items-center gap-2 py-3 text-center">
              <button
                v-if="hasMore"
                type="button"
                class="btn btn-quiet btn-xs"
                :disabled="isLoading"
                @click="loadMore"
              >
                <IconLoader v-if="isLoading" class="size-3.5 animate-spin" aria-hidden="true" />
                <span>{{ t('common.loadMore') }}</span>
              </button>
              <p v-else class="mono-id">{{ t('publisher.noMorePosts', { count: posts.length }) }}</p>
            </div>

            <!-- Empty State -->
            <div
              v-else-if="!error"
              class="plate px-6 py-12 text-center"
            >
              <p class="voice text-[13px]">{{ t('publisher.noPosts') }}</p>
            </div>
          </section>
        </div>

        <!-- Right Column - Sidebar -->
        <aside class="space-y-3 lg:sticky lg:top-20 lg:self-start">
          <!-- Activity Heatmap -->
          <ActivityHeatmap :heatmap="heatmap" :status="heatmapStatus" />

          <!-- Verification Info -->
          <div v-if="publisher.verification" class="card-tint p-4">
            <div class="mb-1.5 flex items-center gap-2">
              <IconShieldCheck class="size-4 text-primary" />
              <h3 class="text-xs font-bold text-base-content">
                {{ publisher.verification.title }}
              </h3>
            </div>
            <p
              v-if="publisher.verification.description"
              class="text-xs leading-relaxed text-dim"
            >
              {{ publisher.verification.description }}
            </p>
            <p
              v-if="publisher.verification.verifiedBy"
              class="mt-2 text-2xs text-faint"
            >
              {{ t('publisher.verifiedBy', { name: publisher.verification.verifiedBy }) }}
            </p>
          </div>

          <!-- Publisher Stats -->
          <div class="plate p-4">
            <h3 class="eyebrow mb-3">
              {{ t('publisher.stats') }}
            </h3>
            <div class="grid grid-cols-2 gap-2.5">
              <div class="rounded-chip bg-base-100/75 p-3 text-center">
                <div class="numeric text-xl font-bold text-base-content">
                  {{ totalPosts.toLocaleString() }}
                </div>
                <div class="mono-id mt-0.5">{{ t('publisher.postsStat') }}</div>
              </div>
              <div class="rounded-chip bg-base-100/75 p-3 text-center">
                <div class="numeric text-xl font-bold text-base-content">
                  {{ pinnedPosts.length }}
                </div>
                <div class="mono-id mt-0.5">{{ t('publisher.pinnedStat') }}</div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <CollectionDetailDrawer
        v-model:open="collectionDrawerOpen"
        :publisher-name="publisherName"
        :collection="activeCollection"
      />
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { Post, PostCollection, Publisher } from "~/types/post";
import type { HeatmapData } from "~/utils/api";
import {
  fetchPublisher,
  fetchPublisherPosts,
  fetchPublisherCollections,
  fetchPublisherHeatmap,
  fetchPublisherPinnedPosts,
  fetchPublisherSubscriptionStatus,
  subscribeToPublisher,
  unsubscribeFromPublisher,
  setPublisherNotify,
} from "~/utils/api";
import { renderMarkdown } from "~/utils/markdown";
import { IconSearch } from "#components";

const route = useRoute();
const auth = useAuth();
const { t } = useI18n();
const publisherName = computed(() => route.params.name as string);

// State
const publisher = ref<Publisher | null>(null);
const pinnedPosts = ref<Post[]>([]);
const collections = ref<PostCollection[]>([]);
const activeCollection = ref<PostCollection | null>(null);
const collectionDrawerOpen = ref(false);
const posts = ref<Post[]>([]);
const heatmap = ref<HeatmapData | null>(null);
const subStatus = ref<{
  status: "none" | "pending" | "following" | "subscribed";
  isPending: boolean;
  subscription?: { isActive: boolean; notify: boolean };
} | null>(null);
const notFound = ref(false);
const error = ref<string | null>(null);
const isLoading = ref(false);
const isRefreshing = ref(false);
const isSubscribing = ref(false);
const totalPosts = ref(0);
const offset = ref(0);
const hasMore = ref(false);
const heatmapStatus = ref<"pending" | "success" | "error">("pending");

// Filters
const contentType = ref<"all" | "posts" | "articles">("all");
const includeReplies = ref<boolean | null>(null);
const mediaOnly = ref(false);
const orderDesc = ref(true);
const query = ref("");

// Computed
const status = computed(() =>
  publisher.value ? "success" : error.value ? "error" : "pending",
);
const isAuthenticated = computed(() => auth.isAuthenticated.value);
const isOwnPublisher = computed(() => {
  if (!auth.user.value || !publisher.value?.account) return false;
  return auth.user.value.id === publisher.value.account.id;
});
const displayName = computed(
  () => publisher.value?.nick || publisher.value?.name || t("common.unknown"),
);
const avatarUrl = computed(() => publisher.value?.picture ?? null);
const backgroundUrl = computed(() => publisher.value?.background ?? null);
const bioHtml = computed(() => {
  if (!publisher.value?.bio) return "";
  return renderMarkdown(publisher.value.bio);
});
const hasActiveLivestream = ref(false); // TODO: fetch from API

const seoTitle = computed(() => displayName.value);
const seoDescription = computed(() => publisher.value?.bio || `@${publisher.value?.name} on Solar Network`);
const seoUrl = computed(() => `https://solian.app/publishers/${publisher.value?.name}`);

// Fetch publisher data with useAsyncData for SSR
const {
  data: publisherData,
  status: publisherStatus,
  error: publisherError,
} = await useAsyncData(
  `publisher-${publisherName.value}`,
  () => fetchPublisher(publisherName.value),
  { watch: [publisherName] }
);

// Fetch pinned posts
const { data: pinnedData } = await useAsyncData(
  `publisher-pinned-${publisherName.value}`,
  () => fetchPublisherPinnedPosts(publisherName.value),
  { watch: [publisherName], default: () => [] }
);

// Fetch heatmap
const { data: heatmapData } = await useAsyncData(
  `publisher-heatmap-${publisherName.value}`,
  () => fetchPublisherHeatmap(publisherName.value),
  { watch: [publisherName] }
);

// Fetch collections
const { data: collectionsData } = await useAsyncData(
  `publisher-collections-${publisherName.value}`,
  () => fetchPublisherCollections(publisherName.value),
  { watch: [publisherName], default: () => [] }
);

// Watch and update refs
watch(publisherData, (data) => {
  if (data) {
    publisher.value = data;
    notFound.value = false;
    error.value = null;
  }
}, { immediate: true });

watch(pinnedData, (data) => {
  if (data) pinnedPosts.value = data;
}, { immediate: true });

watch(heatmapData, (data) => {
  if (data) {
    heatmap.value = data;
    heatmapStatus.value = 'success';
  }
}, { immediate: true });

watch(collectionsData, (data) => {
  if (data) collections.value = data;
}, { immediate: true });

watch(publisherError, (err) => {
  if (err) {
    if (err.message?.includes('404')) {
      notFound.value = true;
    } else {
      error.value = err.message || t('publisher.loadFailed');
    }
  }
}, { immediate: true });

watch(publisherStatus, (s) => {
  if (s === 'success' && publisherData.value) {
    publisher.value = publisherData.value;
  }
}, { immediate: true });

// OG Image - pass only name, component fetches data server-side
defineOgImage('PublisherOgImage', { publisherName: computed(() => route.params.name as string) })

useSolarSeo({
	title: () => seoTitle.value,
	description: () => seoDescription.value,
	image: () => avatarUrl.value,
	url: () => seoUrl.value,
	type: 'profile',
		breadcrumbs: () => [
			{ name: t('nav.home'), item: 'https://solian.app' },
			{ name: t('publisher.seoTitle'), item: 'https://solian.app/publishers' },
			{ name: seoTitle.value, item: seoUrl.value }
		]
});

// Methods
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

function handleMarkdownClick(e: MouseEvent) {
  const target = e.target as HTMLElement;

  // Handle mention chip clicks
  if (target.closest(".mention-chip")) {
    e.preventDefault();
    const href = target.closest("a")?.getAttribute("href");
    if (href) {
      navigateTo(href);
    }
    return;
  }

  // Handle spoiler toggles
  if (target.classList.contains("spoiler")) {
    target.classList.toggle("revealed");
  }
}

function cycleRepliesFilter() {
  if (includeReplies.value === null) includeReplies.value = true;
  else if (includeReplies.value === true) includeReplies.value = false;
  else includeReplies.value = null;
  reloadWithFilters();
}

function toggleMediaOnly() {
  mediaOnly.value = !mediaOnly.value;
  reloadWithFilters();
}

function toggleOrder() {
  orderDesc.value = !orderDesc.value;
  reloadWithFilters();
}

function setContentType(type: "all" | "posts" | "articles") {
  contentType.value = type;
  reloadWithFilters();
}

async function reloadWithFilters() {
  if (!publisherName.value) return;
  isLoading.value = true;
  isRefreshing.value = true;
  error.value = null;
  try {
    const result = await fetchPublisherPosts(publisherName.value, 20, 0, {
      type:
        contentType.value === "posts"
          ? "0"
          : contentType.value === "articles"
            ? "1"
            : undefined,
      replies: includeReplies.value,
      media: mediaOnly.value,
      orderDesc: orderDesc.value,
      queryTerm: query.value.trim() || undefined,
    });
    posts.value = result.posts;
    totalPosts.value = result.total;
    offset.value = result.posts.length;
    hasMore.value = result.posts.length < result.total;
  } catch (err) {
    error.value = err instanceof Error ? err.message : t('publisher.postsLoadFailed');
  } finally {
    isLoading.value = false;
    isRefreshing.value = false;
  }
}

async function loadMore() {
  if (!hasMore.value || isLoading.value) return;
  isLoading.value = true;
  error.value = null;
  try {
    const result = await fetchPublisherPosts(
      publisherName.value,
      20,
      offset.value,
      {
        type:
          contentType.value === "posts"
            ? "0"
            : contentType.value === "articles"
              ? "1"
              : undefined,
        replies: includeReplies.value,
        media: mediaOnly.value,
        orderDesc: orderDesc.value,
        queryTerm: query.value.trim() || undefined,
      },
    );
    const more = result.posts;
    posts.value = [...posts.value, ...more];
    offset.value += more.length;
    hasMore.value = posts.value.length < result.total;
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : t('publisher.loadMoreFailed');
  } finally {
    isLoading.value = false;
  }
}

async function subscribe() {
  if (!publisherName.value) return;
  isSubscribing.value = true;
  try {
    await subscribeToPublisher(publisherName.value);
    await loadSubscriptionStatus();
  } catch (err) {
    error.value = err instanceof Error ? err.message : t('publisher.subscribeFailed');
  } finally {
    isSubscribing.value = false;
  }
}

async function unsubscribe() {
  if (!publisherName.value) return;
  const confirmed = await useAlert().confirm(t('common.confirm'), t('publisher.unsubscribeConfirm'));
  if (!confirmed) return;
  isSubscribing.value = true;
  try {
    await unsubscribeFromPublisher(publisherName.value);
    await loadSubscriptionStatus();
  } catch (err) {
    error.value = err instanceof Error ? err.message : t('publisher.unsubscribeFailed');
  } finally {
    isSubscribing.value = false;
  }
}

async function toggleNotify() {
  if (!publisherName.value || !subStatus.value?.subscription) return;
  const currentNotify = subStatus.value.subscription.notify;
  try {
    await setPublisherNotify(publisherName.value, !currentNotify);
    await loadSubscriptionStatus();
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : t('publisher.notifyUpdateFailed');
  }
}

async function loadSubscriptionStatus() {
  if (!isAuthenticated.value || !publisherName.value) return;
  try {
    const status = await fetchPublisherSubscriptionStatus(publisherName.value);
    subStatus.value = status;
  } catch {
    subStatus.value = null;
  }
}

async function shareProfile() {
  if (publisher.value?.name) {
    const url = `https://solian.app/${publisher.value.name}`;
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

function openCollection(collection: PostCollection) {
  activeCollection.value = collection;
  collectionDrawerOpen.value = true;
}

function handleBoost(_post: Post) {
  // TODO: Implement boost
}

function handleShare(post: Post) {
  navigator.share?.({
    title:
      post.title || `${post.publisher?.nick || post.publisher?.name}'s Post`,
    text: post.content.slice(0, 100),
    url: `${window.location.origin}/posts/${post.id}`,
  });
}

function handleReply(post: Post) {
  navigateTo(`/posts/${post.id}`);
}

// Load additional data on mount
onMounted(async () => {
  try {
    // Load posts
    await reloadWithFilters();

    // Load subscription if authenticated
    if (isAuthenticated.value) {
      await loadSubscriptionStatus();
    }
  } catch (err) {
    console.error('Failed to load additional data:', err);
  }
});
</script>
