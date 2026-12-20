<template>
  <RealmShell
    :realm="realm"
    :member-count="memberCount"
    :posts-count="total"
    :is-member="isMember"
    :membership="myMembership"
    :is-joining="isJoining"
    :active-tab="activeSection"
    handle-chats-locally
    :not-found="notFound"
    :error="error"
    @join="handleJoin"
    @open-chats="setSection('chats')"
  >
        <!-- Section switcher (Posts / Public Chats) -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <TabBox
            :tabs="sectionTabs"
            :active="activeSection"
            :label="displayName"
            flush
            @select="setSection"
          />
        </div>

        <!-- POSTS SECTION -->
        <section
          v-if="activeSection === 'posts'"
          class="plate overflow-hidden"
        >
          <!-- Filters toolbar -->
          <div class="space-y-3 px-4 py-3.5">
            <div
              v-if="isRefreshing"
              class="flex items-center gap-2 text-xs text-dim"
            >
              <IconLoader class="size-3.5 animate-spin" aria-hidden="true" />
              <span>{{ t("realms.refreshing") }}</span>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <div class="flex rounded-card bg-base-200/80 p-0.5">
                <button
                  v-for="tab in contentTabs"
                  :key="tab.key"
                  type="button"
                  class="rounded-control px-3 py-1 text-2xs font-medium transition-colors"
                  :class="
                    contentType === tab.key
                      ? 'bg-raised font-semibold text-base-content'
                      : 'text-faint hover:text-base-content'
                  "
                  @click="setContentType(tab.key)"
                >
                  {{ tab.label }}
                </button>
              </div>

              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  class="btn btn-quiet btn-xs gap-1 bg-base-200/70"
                  @click="cycleRepliesFilter"
                >
                  <IconMessageCircle class="size-3.5" aria-hidden="true" />
                  {{ t("realms.replies", { value: repliesLabel }) }}
                </button>
                <button
                  type="button"
                  class="btn btn-quiet btn-xs gap-1"
                  :class="mediaOnly ? 'bg-primary/15 text-primary' : 'bg-base-200/70'"
                  @click="toggleMediaOnly"
                >
                  <IconImage class="size-3.5" aria-hidden="true" />
                  {{
                    t("realms.mediaOnly", {
                      value: mediaOnly ? t("realms.on") : t("realms.off"),
                    })
                  }}
                </button>
                <button
                  type="button"
                  class="btn btn-quiet btn-xs gap-1 bg-base-200/70"
                  @click="toggleOrder"
                >
                  <IconArrowDownUp class="size-3.5" aria-hidden="true" />
                  {{
                    t("realms.order", {
                      value: orderDesc ? t("realms.newest") : t("realms.oldest"),
                    })
                  }}
                </button>
              </div>

              <form
                class="min-w-0 flex-1 sm:ml-auto sm:max-w-xs"
                role="search"
                @submit.prevent="reloadWithFilters"
              >
                <TextField
                  v-model="query"
                  :placeholder="t('realms.searchPosts')"
                  :aria-label="t('realms.searchPosts')"
                  type="search"
                  size="xs"
                  bare
                  :suffix-icon="IconSearch"
                />
              </form>
            </div>
          </div>

          <div
            v-if="postsError"
            class="mx-4 mb-3 rounded-card bg-error/10 px-4 py-3 text-sm text-error"
          >
            {{ postsError }}
          </div>

          <!-- Feed posts -->
          <div
            v-if="posts.length > 0"
            class="space-y-3 px-4 pb-4"
            :class="isRefreshing ? 'opacity-60' : ''"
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

          <div
            v-else-if="!postsError && !isLoadingPosts"
            class="px-4 py-14 text-center text-sm text-faint"
          >
            {{ t("realms.noPostsWithFilters") }}
          </div>

          <div
            ref="loadMoreSentinel"
            class="flex min-h-12 flex-col items-center justify-center gap-2 px-4 py-4"
          >
            <span
              v-if="isLoadingPosts && posts.length > 0"
              class="mono-id"
            >
              {{ t("common.loading") }}
            </span>
            <button
              v-else-if="hasMore && posts.length > 0"
              type="button"
              class="btn btn-quiet btn-xs"
              :disabled="isLoadingPosts"
              @click="loadMore"
            >
              {{ t("common.loadMore") }}
            </button>
            <p
              v-else-if="!hasMore && posts.length > 0"
              class="mono-id"
            >
              {{ t("realms.noMorePosts") }}
            </p>
          </div>
        </section>

        <!-- CHATS SECTION (Public Chat Preview) -->
        <section v-else class="space-y-3">
          <!-- Loading rooms -->
          <ConsolePanel v-if="chatsLoading" flush>
            <LoadingSkeleton variant="rows" :rows="4" />
          </ConsolePanel>

          <template v-else>
            <!-- Room switcher strip when multiple public/visible rooms exist -->
            <div
              v-if="chatRooms.length > 0"
              class="plate overflow-hidden p-3"
            >
              <div class="mb-2 flex items-center justify-between px-1">
                <h2 class="text-[13px] font-bold text-base-content">
                  {{ t("realms.channels") }}
                </h2>
                <span class="mono-id numeric">
                  {{ chatRooms.length }}
                </span>
              </div>

              <div class="grid gap-1.5 sm:grid-cols-2">
                <NuxtLink
                  v-for="room in chatRooms"
                  :key="room.id"
                  :to="chatRoomUrl(room)"
                  class="flex items-center gap-3 rounded-card px-3 py-2.5 text-left transition-colors hover:bg-base-200"
                >
                  <div class="h-8 w-8 shrink-0 overflow-hidden rounded-chip bg-base-300">
                    <FileImage
                      v-if="room.picture"
                      :file="room.picture"
                      :alt="room.name || 'chat'"
                      class="h-full w-full object-cover"
                    />
                    <div
                      v-else
                      class="grid h-full w-full place-items-center bg-primary/15 text-primary"
                    >
                      <IconHash v-if="room.isPublic" class="size-3.5" aria-hidden="true" />
                      <IconLock v-else class="size-3.5" aria-hidden="true" />
                    </div>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-1.5">
                      <span class="truncate text-[13px] font-semibold text-base-content">
                        {{ room.name || room.slug || t("realms.publicChat") }}
                      </span>
                      <span
                        v-if="room.isPublic"
                        class="rounded-chip bg-success/12 px-1.5 py-0 text-[10px] font-medium text-success"
                      >
                        {{ t("realms.realmPublic") }}
                      </span>
                    </div>
                    <p
                      v-if="room.description"
                      class="truncate text-[11.5px] text-faint"
                    >
                      {{ room.description }}
                    </p>
                  </div>
                </NuxtLink>
              </div>
            </div>

            <!-- Open public channel by slug (works even unauthorized!) -->
            <div
              v-if="chatsRequiresAuth"
              class="plate flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div class="min-w-0">
                <p class="text-[13px] font-semibold text-base-content">
                  {{ t("realms.openChannelBySlugTitle") }}
                </p>
                <p class="text-[12px] text-dim">
                  {{ t("realms.openChannelBySlugDesc") }}
                </p>
              </div>
              <form
                class="flex shrink-0 items-center gap-2"
                @submit.prevent="openChannelBySlug"
              >
                <TextField
                  v-model="channelSlugInput"
                  :placeholder="t('realms.channelSlugPlaceholder')"
                  :aria-label="t('realms.channelSlugPlaceholder')"
                  size="xs"
                  bare
                  root-class="w-40"
                />
                <button
                  type="submit"
                  class="btn btn-primary btn-xs shrink-0"
                  :disabled="isResolvingSlug || !channelSlugInput.trim()"
                >
                  <IconLoader v-if="isResolvingSlug" class="size-3.5 animate-spin" aria-hidden="true" />
                  <span>{{ t("realms.previewChannel") }}</span>
                </button>
              </form>
            </div>

            <div
              v-if="channelSlugError"
              class="rounded-card bg-error/10 px-4 py-2.5 text-[12.5px] text-error"
            >
              {{ channelSlugError }}
            </div>

            <!-- Empty state when no channels found -->
            <div
              v-else-if="!chatsLoading && chatRooms.length === 0"
              class="plate flex flex-col items-center gap-3 px-6 py-14 text-center"
            >
              <div class="grid size-10 place-items-center rounded-chip bg-base-200/70">
                <IconMessageSquare class="size-5 text-faint" aria-hidden="true" />
              </div>
              <p class="text-[14px] font-semibold text-base-content">
                {{ t("realms.noPublicChatsTitle") }}
              </p>
              <p class="voice max-w-sm text-[13px]">
                {{
                  chatsRequiresAuth
                    ? t("realms.noPublicChatsGuestDesc")
                    : t("realms.noPublicChatsDesc")
                }}
              </p>
              <a
                v-if="chatsRequiresAuth && !auth.isAuthenticated.value"
                :href="signInUrl(`/realms/${realm?.slug}?tab=chats`)"
                class="btn btn-primary btn-xs mt-1"
              >
                <IconLogIn class="size-3.5" aria-hidden="true" />
                {{ t("nav.signIn") }}
              </a>
            </div>
          </template>
        </section>
  </RealmShell>
</template>

<script setup lang="ts">
import type { Realm } from "~/types/realm";
import type { ChatRoom } from "~/types/chat";
import type { Post } from "~/types/post";
import {
  fetchRealm,
  fetchRealmPosts,
  fetchRealmMembers,
  fetchRealmChatRooms,
  fetchPublicChatRoomBySlug,
  signInUrl,
  ApiError,
} from "~/utils/api";
import { getFileUrl } from "~/utils/files";
import { useIntersectionObserver } from "@vueuse/core";
import {
  IconSearch,
  IconImage,
  IconMessageCircle,
  IconMessageSquare,
  IconArrowDownUp,
  IconLock,
  IconLoader,
  IconLogIn,
  IconHash,
} from "#components";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const auth = useAuth();

const realmSlug = computed(() => route.params.slug as string);

const realm = ref<Realm | null>(null);
const posts = ref<Post[]>([]);
const memberCount = ref(0);
const notFound = ref(false);
const error = ref<string | null>(null);
const postsError = ref<string | null>(null);
const isLoadingPosts = ref(false);
const isRefreshing = ref(false);
const total = ref(0);
const offset = ref(0);
const hasMore = ref(false);
const loadMoreSentinel = ref<HTMLElement | null>(null);
const sentinelVisible = ref(false);

const {
  membership: myMembership,
  isMember,
  isJoining,
  refresh: checkMembership,
  join: joinRealmAction,
} = useRealmMembership(realmSlug);

const activeSection = ref<"posts" | "chats">(
  route.query.tab === "chats" ? "chats" : "posts",
);

const contentType = ref<"all" | "posts" | "articles">("all");
const includeReplies = ref<boolean | null>(null);
const mediaOnly = ref(false);
const orderDesc = ref(true);
const query = ref("");

// Public chats state
const chatRooms = ref<ChatRoom[]>([]);
const chatsLoading = ref(false);
const chatsLoaded = ref(false);
const chatsRequiresAuth = ref(false);
const channelSlugInput = ref("");
const isResolvingSlug = ref(false);
const channelSlugError = ref<string | null>(null);

const seoTitle = ref("");
const seoDescription = ref("");

const sectionTabs = computed(() => [
  { key: "posts", label: t("realms.postsTab") },
  { key: "chats", label: t("realms.chatsTab") },
]);

const contentTabs = computed(() => [
  { key: "all" as const, label: t("realms.all") },
  { key: "posts" as const, label: t("realms.postsTab") },
  { key: "articles" as const, label: t("realms.articles") },
]);

const displayName = computed(() => realm.value?.name || "Unknown Realm");
const avatarUrl = computed(() => realm.value?.picture ?? null);

defineOgImage("UniOgImage", {
  title: computed(() => seoTitle.value || "Solar Network"),
  description: computed(() => seoDescription.value || ""),
  iconImage: computed(() =>
    avatarUrl.value ? getFileUrl(avatarUrl.value.id) ?? undefined : undefined,
  ),
});

useHead({
  title: computed(() => seoTitle.value || "Solar Network"),
  meta: [
    {
      name: "description",
      content: computed(
        () =>
          seoDescription.value ||
          "Explore posts, realms, and publishers on Solar Network.",
      ),
    },
    {
      property: "og:title",
      content: computed(() =>
        seoTitle.value
          ? `${seoTitle.value} • Solar Network`
          : "Solar Network",
      ),
    },
    {
      property: "og:description",
      content: computed(
        () =>
          seoDescription.value ||
          "Explore posts, realms, and publishers on Solar Network.",
      ),
    },
  ],
});

const repliesLabel = computed(() => {
  if (includeReplies.value === null) return t("realms.auto");
  return includeReplies.value ? t("realms.on") : t("realms.off");
});

function setSection(key: string) {
  const next = key === "chats" ? "chats" : "posts";
  activeSection.value = next;
  router.replace({
    query: next === "chats" ? { ...route.query, tab: "chats" } : {},
  });
  if (next === "chats" && !chatsLoaded.value) {
    loadRealmChats();
  }
}

watch(
  () => route.query.tab,
  (tab) => {
    const next = tab === "chats" ? "chats" : "posts";
    if (activeSection.value !== next) {
      activeSection.value = next;
      if (next === "chats" && !chatsLoaded.value) {
        loadRealmChats();
      }
    }
  },
);

async function loadRealmChats() {
  if (!realmSlug.value || chatsLoading.value) return;
  chatsLoading.value = true;
  channelSlugError.value = null;
  try {
    const res = await fetchRealmChatRooms(realmSlug.value);
    chatsRequiresAuth.value = res.requiresAuth;
    const rooms = res.rooms;

    chatRooms.value = rooms;
    chatsLoaded.value = true;
  } catch {
    chatsRequiresAuth.value = !auth.isAuthenticated.value;
    chatsLoaded.value = true;
  } finally {
    chatsLoading.value = false;
  }
}

function chatRoomUrl(room: ChatRoom): string {
  const target = room.slug || room.id;
  return `/realms/${encodeURIComponent(realmSlug.value)}/chats/${encodeURIComponent(target)}`;
}

async function openChannelBySlug() {
  const slug = channelSlugInput.value.trim().replace(/^#/, "");
  if (!slug || isResolvingSlug.value) return;
  isResolvingSlug.value = true;
  channelSlugError.value = null;
  try {
    const found = await fetchPublicChatRoomBySlug(realmSlug.value, slug);
    if (!found) {
      channelSlugError.value = t("realms.channelNotFound", { slug });
      return;
    }
    await navigateTo(chatRoomUrl(found));
  } catch (err) {
    channelSlugError.value =
      err instanceof Error ? err.message : t("realms.chatLoadError");
  } finally {
    isResolvingSlug.value = false;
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

function postQueryOptions() {
  return {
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
  };
}

async function reloadWithFilters() {
  if (!realmSlug.value) return;
  isLoadingPosts.value = true;
  isRefreshing.value = true;
  postsError.value = null;
  try {
    const result = await fetchRealmPosts(
      realmSlug.value,
      20,
      0,
      postQueryOptions(),
    );
    posts.value = result.posts;
    total.value = result.total;
    offset.value = result.posts.length;
    hasMore.value = result.posts.length < result.total;
  } catch (err) {
    postsError.value =
      err instanceof Error ? err.message : "Failed to load posts";
  } finally {
    isLoadingPosts.value = false;
    isRefreshing.value = false;
  }
}

async function loadMore() {
  if (!hasMore.value || isLoadingPosts.value) return;
  isLoadingPosts.value = true;
  postsError.value = null;
  try {
    const result = await fetchRealmPosts(
      realmSlug.value,
      20,
      offset.value,
      postQueryOptions(),
    );
    const more = result.posts;
    posts.value = [...posts.value, ...more];
    offset.value += more.length;
    hasMore.value = posts.value.length < result.total;
  } catch (err) {
    postsError.value =
      err instanceof Error ? err.message : "Failed to load more posts";
  } finally {
    isLoadingPosts.value = false;
    if (sentinelVisible.value && hasMore.value) {
      await nextTick();
      loadMore();
    }
  }
}

useIntersectionObserver(
  loadMoreSentinel,
  (entries) => {
    const isIntersecting = entries[0]?.isIntersecting ?? false;
    sentinelVisible.value = isIntersecting;
    if (
      isIntersecting &&
      activeSection.value === "posts" &&
      hasMore.value &&
      !isLoadingPosts.value &&
      posts.value.length > 0
    ) {
      loadMore();
    }
  },
  { rootMargin: "240px" },
);

async function handleJoin() {
  if (!realm.value) return;
  try {
    const joined = await joinRealmAction(realm.value);
    if (joined) memberCount.value += 1;
  } catch {
    // Error toast handled by composable
  }
}

function handleBoost(_post: Post) {}

function handleShare(post: Post) {
  if (navigator.share) {
    navigator.share({
      title:
        post.title || `${post.publisher?.nick || post.publisher?.name}'s Post`,
      text: post.content.slice(0, 100),
      url: `${window.location.origin}/posts/${post.id}`,
    });
  }
}

function handleReply(post: Post) {
  navigateTo(`/posts/${post.id}`);
}

onMounted(async () => {
  try {
    const [data, membersResult, postsResult] = await Promise.all([
      fetchRealm(realmSlug.value),
      fetchRealmMembers(realmSlug.value, 1, 0).catch(() => ({
        members: [],
        total: 0,
      })),
      fetchRealmPosts(realmSlug.value, 20, 0),
    ]);
    realm.value = data;
    memberCount.value = membersResult.total;
    posts.value = postsResult.posts;
    total.value = postsResult.total;
    offset.value = postsResult.posts.length;
    hasMore.value = postsResult.posts.length < postsResult.total;

    await checkMembership();

    seoTitle.value = data.name;
    seoDescription.value = data.description || `Realm: ${data.name}`;

    if (activeSection.value === "chats") {
      loadRealmChats();
    }
  } catch (err) {
    if (
      (err instanceof ApiError && err.status === 404) ||
      (err instanceof Error && err.message.includes("404"))
    ) {
      notFound.value = true;
    } else {
      error.value =
        err instanceof Error ? err.message : t("realms.failedToLoad");
    }
  }
});
</script>
