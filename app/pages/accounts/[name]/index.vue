<template>
  <NuxtLayout name="app">
    <ConsolePanel v-if="accountStatus === 'pending'" flush>
      <LoadingSkeleton variant="feed" :rows="3" />
    </ConsolePanel>

    <!-- Not Found State -->
    <div v-else-if="notFound" class="mx-auto max-w-2xl p-6">
      <div class="plate flex flex-col items-center gap-2 p-8 text-center">
          <IconUserX class="text-dim w-10 h-10" />
          <h1 class="text-xl font-bold">Account not found</h1>
          <p class="voice text-[13px]">
            The profile you requested does not exist.
          </p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="mx-auto max-w-2xl p-6">
      <div class="alert alert-error">
        <span>{{ error }}</span>
      </div>
    </div>

    <!-- Account Profile -->
    <div v-else-if="account" class="mx-auto min-w-0">
      <!-- Profile Hero Plate -->
      <section class="plate overflow-hidden">
        <div
          class="h-32 w-full overflow-hidden bg-base-200 sm:h-44"
        >
          <FileImage
            v-if="backgroundUrl"
            :file="backgroundUrl"
            :alt="`${displayName} background`"
            class="h-full w-full object-cover"
          />
        </div>
        <div
          class="flex flex-col gap-4 px-4 pb-5 pt-0 sm:flex-row sm:items-end sm:gap-5 sm:px-6"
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

          <div class="min-w-0 flex-1 sm:pt-3">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="min-w-0 max-w-full">
                <AccountName
                  :account="account"
                  :text-override="displayName"
                  size="xl"
                  class="max-w-full"
                />
              </h1>
              <span
                v-if="account.profile?.verification?.title"
                class="chip chip-active !px-2.5 !py-0.5 gap-1"
              >
                <IconShieldCheck class="size-3" />
                {{ account.profile.verification.title }}
              </span>
            </div>
            <p class="mono-id mt-0.5 truncate">
              @{{ account.name }}
            </p>
            <ActivityPresence :account="account" class="mt-2" />
          </div>

          <!-- Actions: primary CTA + quiet tonal share + overflow menu for moderation -->
          <div class="flex shrink-0 flex-wrap items-center gap-1.5">
            <template v-if="isAuthenticated && !isCurrentUser">
              <button
                v-if="relationship?.isFriend"
                type="button"
                class="btn btn-sm gap-1.5 bg-base-100 text-dim"
                disabled
              >
                <IconUserCheck class="size-3.5" />
                Friends
              </button>
              <button
                v-else
                type="button"
                class="btn btn-primary btn-sm gap-1.5"
                :disabled="isActionLoading"
                @click="addFriend"
              >
                <IconLoader
                  v-if="isActionLoading"
                  class="size-3.5 animate-spin"
                />
                <IconUserPlus v-else class="size-3.5" />
                Add Friend
              </button>

              <button
                type="button"
                class="btn btn-sm gap-1.5"
                :class="relationship?.isFriend ? 'btn-primary' : 'bg-base-100 text-dim hover:bg-base-200 hover:text-base-content'"
                :disabled="isActionLoading"
                @click="sendMessage"
              >
                <IconMessageCircle class="size-3.5" />
                Message
              </button>
            </template>

            <button
              type="button"
              class="btn btn-sm btn-square bg-base-100 text-dim hover:bg-base-200 hover:text-base-content"
              aria-label="Share profile"
              @click="shareProfile"
            >
              <IconShare2 class="size-3.5" />
            </button>

            <div
              v-if="isAuthenticated && !isCurrentUser"
              ref="profileMenuRoot"
              class="relative"
            >
              <button
                type="button"
                class="btn btn-sm btn-square bg-base-100 text-dim hover:bg-base-200 hover:text-base-content"
                aria-label="More actions"
                aria-haspopup="menu"
                :aria-expanded="profileMenuOpen"
                @click.stop="profileMenuOpen = !profileMenuOpen"
              >
                <IconMoreHorizontal class="size-4" />
              </button>

              <ul
                v-if="profileMenuOpen"
                class="menu-plate absolute right-0 top-full z-40 mt-1.5 w-44 p-1.5 text-xs"
                role="menu"
              >
                <li>
                  <button
                    v-if="relationship?.isBlocked"
                    type="button"
                    class="post-menu-row"
                    role="menuitem"
                    :disabled="isActionLoading"
                    @click="profileMenuOpen = false; unblock()"
                  >
                    <IconUserX class="size-3.5 shrink-0" />
                    Unblock
                  </button>
                  <button
                    v-else
                    type="button"
                    class="post-menu-row hover:!bg-error/10 hover:!text-error"
                    role="menuitem"
                    :disabled="isActionLoading"
                    @click="profileMenuOpen = false; block()"
                  >
                    <IconBan class="size-3.5 shrink-0" />
                    Block
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    class="post-menu-row hover:!bg-error/10 hover:!text-error"
                    role="menuitem"
                    @click="profileMenuOpen = false; reportUser()"
                  >
                    <IconFlag class="size-3.5 shrink-0" />
                    Report
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- Two-column body: board/activity (main) + bio sidebar on desktop -->
      <div
        class="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-3"
      >
        <!-- Main column: tabs + board / activity -->
        <div class="order-2 min-w-0 space-y-4 lg:order-1 lg:col-span-2">
          <div role="tablist" class="segmented">
            <button
              type="button"
              role="tab"
              class="segmented-item"
              :class="activeTab === 'board' ? 'segmented-item-active' : ''"
              :aria-selected="activeTab === 'board'"
              @click="activeTab = 'board'"
            >
              Board
            </button>
            <button
              type="button"
              role="tab"
              class="segmented-item"
              :class="activeTab === 'solink' ? 'segmented-item-active' : ''"
              :aria-selected="activeTab === 'solink'"
              @click="activeTab = 'solink'"
            >
              Solink
            </button>
            <button
              type="button"
              role="tab"
              class="segmented-item"
              :class="activeTab === 'activity' ? 'segmented-item-active' : ''"
              :aria-selected="activeTab === 'activity'"
              @click="activeTab = 'activity'"
            >
              Activity
            </button>
          </div>

          <!-- Board tab -->
          <div v-show="activeTab === 'board'" class="w-full min-w-0 space-y-3">
            <LoadingSkeleton
              v-if="boardLoading"
              variant="feed"
              :rows="3"
            />
            <AccountBoard
              v-else
              :account="account"
              :items="boardItems"
              :uname="accountName"
              :publishers="publishers"
              :badge-manifest="badgeManifestStore.manifest"
            />
          </div>

          <!-- Solink (Pulsar) tab -->
          <div v-if="solinkMounted" v-show="activeTab === 'solink'" class="w-full min-w-0">
            <PulsarProfileTab
              :username="accountName"
              :show-work-statuses="isCurrentUser"
            />
          </div>

          <!-- Activity timeline tab -->
          <section v-show="activeTab === 'activity'" class="w-full min-w-0 space-y-3">
            <LoadingSkeleton
              v-if="isLoadingTimeline && timelineItems.length === 0"
              variant="feed"
              :rows="4"
            />

            <div
              v-else-if="timelineItems.length > 0"
              class="space-y-2.5 transition-opacity"
              :class="isLoadingTimeline ? 'opacity-60' : 'opacity-100'"
            >
              <AccountTimelineItem
                v-for="item in groupedTimelineItems"
                :key="item.id"
                :item="item.item"
                :duplicate-count="item.count"
              />
            </div>

            <div v-if="timelineItems.length > 0" class="py-3 text-center">
              <button
                v-if="hasMoreTimeline"
                type="button"
                class="btn btn-quiet btn-xs"
                :disabled="isLoadingTimeline"
                @click="loadMoreTimeline"
              >
                <IconLoader
                  v-if="isLoadingTimeline"
                  class="size-3.5 animate-spin"
                />
                <span>Load more</span>
              </button>
              <p v-else class="mono-id">No more activity</p>
            </div>

            <div
              v-else-if="!isLoadingTimeline"
              class="plate px-6 py-12 text-center"
            >
              <p class="voice text-[13px]">No activity yet.</p>
            </div>
          </section>
        </div>

        <!-- Sidebar: bio + meta (right on desktop, above content on mobile) -->
        <aside
          class="order-1 w-full min-w-0 space-y-3 lg:sticky lg:top-20 lg:order-2 lg:self-start"
        >
          <div v-if="account.profile?.bio" class="plate p-4 sm:p-5">
            <div
              class="markdown markdown-compact min-w-0"
              :class="!isBioExpanded && bioNeedsToggle ? 'line-clamp-4' : ''"
              v-html="bioHtml"
              @click="handleMarkdownClick"
            />
            <button
              v-if="bioNeedsToggle"
              type="button"
              class="mt-2 text-2xs font-semibold text-primary hover:underline"
              @click="isBioExpanded = !isBioExpanded"
            >
              {{ isBioExpanded ? "Show less" : "Show more" }}
            </button>
          </div>

          <div v-if="botDeveloper?.publisher" class="plate p-4">
            <div class="flex items-center gap-2.5 text-xs text-dim">
              <IconBot class="size-4 shrink-0 text-primary" />
              <span>
                Automated by
                <NuxtLink
                  :to="`/publishers/${botDeveloper.publisher.name}`"
                  class="font-semibold text-base-content hover:underline"
                >
                  {{
                    botDeveloper.publisher.nick || botDeveloper.publisher.name
                  }}
                </NuxtLink>
              </span>
            </div>
          </div>

          <div v-if="punishment" class="rounded-card bg-error/10 p-4">
            <div class="flex items-center gap-3">
              <div
                class="grid size-9 shrink-0 place-items-center rounded-chip bg-error/15 text-error"
              >
                <IconAlertTriangle class="size-4" />
              </div>
              <div class="min-w-0 flex-1">
                <h3 class="text-xs font-semibold text-error">Account Restrictions</h3>
                <p class="mt-0.5 text-2xs text-error/80">
                  This account has active restrictions
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type {
  SnAccount,
  SnAccountPunishment,
  SnAccountTimelineItem,
  AccountBoardItem,
} from "~/types/auth";
import type { Publisher } from "~/types/post";
import {
  fetchAccount,
  fetchAccountActivityTimeline,
  fetchAccountRelationship,
  addAccountAsFriend,
  blockAccount,
  unblockAccount,
  fetchAccountPunishment,
  fetchAccountBotDeveloper,
  fetchPublicAccountBoard,
  fetchAccountPublishers,
  defaultAccountBoard,
} from "~/utils/api";
import { getFileUrl } from "~/utils/files";
import { renderMarkdown } from "~/utils/markdown";

const route = useRoute();
const auth = useAuth();
const { notify, confirm } = useAlert();
const accountName = computed(() => route.params.name as string);

// `/accounts/me` has no page of its own here: this explorer reads other
// people's content, so a signed-in reader is sent to their own public profile
// rather than shown an "account not found" page for the literal name `me`.
watchEffect(() => {
  if (accountName.value !== "me") return;
  const own = useAuth().user.value?.name;
  void navigateTo(own ? `/accounts/${encodeURIComponent(own)}` : "/", { replace: true });
});

const account = ref<SnAccount | null>(null);
const publishers = ref<Publisher[]>([]);
const boardItems = ref<AccountBoardItem[]>(defaultAccountBoard());
const boardLoading = ref(true);
const timelineItems = ref<SnAccountTimelineItem[]>([]);
const relationship = ref<{
  status: number;
  isFriend: boolean;
  isBlocked: boolean;
} | null>(null);
const notFound = ref(false);
const error = ref<string | null>(null);
const isLoadingTimeline = ref(false);
const isActionLoading = ref(false);
const timelineOffset = ref(0);
const hasMoreTimeline = ref(false);
const isBioExpanded = ref(false);
const profileMenuOpen = ref(false);
const profileMenuRoot = ref<HTMLElement | null>(null);
const botDeveloper = ref<{
  publisher?: { name: string; nick?: string };
} | null>(null);
const punishment = ref<SnAccountPunishment | null>(null);
const badgeManifestStore = useBadgeManifestStore();
const activeTab = ref<"board" | "solink" | "activity">("board");
const solinkMounted = ref(false);

const accountStatus = computed(() =>
  account.value ? "success" : error.value ? "error" : "pending",
);
const isAuthenticated = computed(() => auth.isAuthenticated.value);
const isCurrentUser = computed(() => {
  if (!auth.user.value || !account.value) return false;
  return auth.user.value.id === account.value.id;
});
const displayName = computed(
  () => account.value?.nick || account.value?.name || "Unknown",
);
const avatarUrl = computed(() => account.value?.profile?.picture ?? null);
const backgroundUrl = computed(() => account.value?.profile?.background ?? null);
const bioHtml = computed(() => {
  if (!account.value?.profile?.bio) return "";
  return renderMarkdown(account.value.profile.bio);
});
const bioNeedsToggle = computed(() => {
  const raw = account.value?.profile?.bio?.trim() ?? "";
  return raw.length > 160 || raw.split("\n").length > 4;
});

const {
  data: accountData,
  error: fetchError,
} = await useAsyncData(
  `account-${accountName.value}`,
  () => fetchAccount(accountName.value),
  { watch: [accountName] },
);

watch(
  accountData,
  (data) => {
    if (data) {
      account.value = data;
      notFound.value = false;
      error.value = null;
    }
  },
  { immediate: true },
);

watch(
  fetchError,
  (err) => {
    if (err) {
      if (err.message?.includes("404")) {
        notFound.value = true;
      } else {
        error.value = err.message || "Failed to load account";
      }
    }
  },
  { immediate: true },
);

const seoTitle = computed(() =>
  account.value ? `${displayName.value} (@${account.value.name})` : "",
);
const seoDescription = computed(
  () =>
    account.value?.profile?.bio ||
    `View profile for @${account.value?.name}`,
);
const seoImage = computed(
  () => getFileUrl(account.value?.profile?.picture?.id) || undefined,
);
const seoUrl = computed(() => `https://solian.app/@${account.value?.name}`);

defineOgImage("AccountOgImage", {
  accountName: computed(() => route.params.name as string),
});

useSolarSeo({
  title: () => seoTitle.value,
  description: () => seoDescription.value,
  image: () => seoImage.value,
  url: () => seoUrl.value,
  type: "profile",
  breadcrumbs: () => [
    { name: "Home", item: "https://solian.app" },
    { name: seoTitle.value, item: seoUrl.value },
  ],
});

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0]?.toUpperCase())
      .slice(0, 2)
      .join("") || "?"
  );
}

function handleMarkdownClick(e: MouseEvent) {
  const target = e.target as HTMLElement;
  if (target.closest(".mention-chip")) {
    e.preventDefault();
    const href = target.closest("a")?.getAttribute("href");
    if (href) navigateTo(href);
    return;
  }
  if (target.classList.contains("spoiler")) {
    target.classList.toggle("revealed");
  }
}

const groupedTimelineItems = computed(() => {
  const items = timelineItems.value;
  if (items.length === 0) return [];

  const grouped: {
    id: string;
    item: SnAccountTimelineItem;
    count: number;
  }[] = [];
  let currentGroup: { item: SnAccountTimelineItem; count: number } | null =
    null;

  for (const item of items) {
    if (!currentGroup || !canGroupItems(currentGroup.item, item)) {
      currentGroup = { item, count: 1 };
      grouped.push({ id: item.id, item, count: 1 });
    } else {
      currentGroup.count++;
      const lastEntry = grouped[grouped.length - 1];
      if (lastEntry) lastEntry.count = currentGroup.count;
    }
  }

  return grouped;
});

function canGroupItems(
  a: SnAccountTimelineItem,
  b: SnAccountTimelineItem,
): boolean {
  if (a.eventType !== b.eventType) return false;
  if (a.eventType === 0) return false;
  if (a.eventType === 1 && a.activity && b.activity) {
    if (
      a.activity.manualId === "spotify" ||
      b.activity.manualId === "spotify"
    )
      return false;
    if (
      a.activity.manualId !== b.activity.manualId ||
      a.activity.type !== b.activity.type
    )
      return false;
    if (
      a.activity.manualId === "steam" &&
      a.activity.meta &&
      b.activity.meta
    ) {
      return a.activity.meta.game_id === b.activity.meta.game_id;
    }
    return a.activity.title === b.activity.title;
  }
  return false;
}

async function loadTimeline() {
  if (!accountName.value) return;
  isLoadingTimeline.value = true;
  try {
    const result = await fetchAccountActivityTimeline(
      accountName.value,
      20,
      timelineOffset.value,
    );
    if (timelineOffset.value === 0) {
      timelineItems.value = result.items;
    } else {
      timelineItems.value.push(...result.items);
    }
    timelineOffset.value += result.items.length;
    hasMoreTimeline.value = timelineItems.value.length < result.total;
  } catch (err) {
    console.error("Failed to load timeline:", err);
  } finally {
    isLoadingTimeline.value = false;
  }
}

async function loadMoreTimeline() {
  await loadTimeline();
}

async function loadRelationship() {
  if (!account.value?.id || isCurrentUser.value) return;
  try {
    relationship.value = await fetchAccountRelationship(account.value.id);
  } catch {
    relationship.value = null;
  }
}

async function loadBotDeveloper() {
  if (!account.value?.automatedId) {
    botDeveloper.value = null;
    return;
  }
  try {
    botDeveloper.value = await fetchAccountBotDeveloper(
      account.value.automatedId,
    );
  } catch {
    botDeveloper.value = null;
  }
}

async function loadPunishment() {
  if (!accountName.value) return;
  try {
    punishment.value = await fetchAccountPunishment(accountName.value);
  } catch {
    punishment.value = null;
  }
}

async function loadBoard() {
  if (!accountName.value) return;
  boardLoading.value = true;
  try {
    boardItems.value = await fetchPublicAccountBoard(accountName.value);
  } catch {
    boardItems.value = defaultAccountBoard();
  } finally {
    boardLoading.value = false;
  }
}

async function loadPublishers() {
  if (!account.value?.id) return;
  try {
    publishers.value = await fetchAccountPublishers(account.value.id);
  } catch {
    publishers.value = [];
  }
}

async function addFriend() {
  if (!account.value?.id) return;
  isActionLoading.value = true;
  try {
    await addAccountAsFriend(account.value.id);
    await loadRelationship();
  } catch (err) {
    await notify(err instanceof Error ? err.message : "Failed to add friend");
  } finally {
    isActionLoading.value = false;
  }
}

async function block() {
  if (!account.value?.id) return;
  if (!(await confirm("Confirm", "Block this user?"))) return;
  isActionLoading.value = true;
  try {
    await blockAccount(account.value.id);
    await loadRelationship();
  } catch (err) {
    await notify(err instanceof Error ? err.message : "Failed to block");
  } finally {
    isActionLoading.value = false;
  }
}

async function unblock() {
  if (!account.value?.id) return;
  isActionLoading.value = true;
  try {
    await unblockAccount(account.value.id);
    await loadRelationship();
  } catch (err) {
    await notify(err instanceof Error ? err.message : "Failed to unblock");
  } finally {
    isActionLoading.value = false;
  }
}

async function sendMessage() {
  if (!account.value?.id) return;
  isActionLoading.value = true;
  try {
    await notify("Direct message feature coming soon!");
  } finally {
    isActionLoading.value = false;
  }
}

async function shareProfile() {
  if (account.value?.name) {
    const url = `https://solian.app/@${account.value.name}`;
    if (navigator.share) {
      await navigator.share({ title: displayName.value, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  }
}

async function reportUser() {
  await notify("Report feature coming soon!");
}

// Lazy-load timeline / Solink when switching tabs
watch(activeTab, (tab) => {
  if (tab === "solink") {
    solinkMounted.value = true;
  } else if (tab === "activity" && timelineItems.value.length === 0) {
    loadTimeline();
  }
});

function closeProfileMenuOutside(event: MouseEvent) {
  if (profileMenuOpen.value && !profileMenuRoot.value?.contains(event.target as Node)) {
    profileMenuOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener("click", closeProfileMenuOutside);
  badgeManifestStore.fetchManifest().catch(() => {});
});

onBeforeUnmount(() => {
  document.removeEventListener("click", closeProfileMenuOutside);
});

// Reload board when account name changes
watch(
  accountName,
  async () => {
    timelineItems.value = [];
    timelineOffset.value = 0;
    activeTab.value = "board";
    solinkMounted.value = false;
    try {
      await Promise.all([loadBoard(), loadPunishment()]);
    } catch (err) {
      console.error("Failed to load board:", err);
    }
  },
  { immediate: true },
);

// Publishers / relationship / bot info depend on loaded account
watch(
  () => account.value?.id,
  async (id) => {
    if (!id) return;
    try {
      await Promise.all([
        loadPublishers(),
        loadRelationship(),
        loadBotDeveloper(),
      ]);
    } catch (err) {
      console.error("Failed to load account extras:", err);
    }
  },
  { immediate: true },
);
</script>
