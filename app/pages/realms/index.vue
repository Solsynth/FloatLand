<template>
  <NuxtLayout name="app">
    <div class="page-measure min-w-0">
      <!-- Header -->
      <PageHeader :title="t('realms.title')" :description="t('realms.subtitle')">
        <template #actions>
          <div
            class="flex items-center gap-0.5 rounded-card bg-base-200/70 p-1"
            role="group"
            :aria-label="t('common.gridView')"
          >
            <button
              type="button"
              class="btn btn-xs px-1.5"
              :class="displayMode === 'card' ? 'bg-raised text-base-content' : 'btn-quiet'"
              :title="t('common.gridView')"
              :aria-pressed="displayMode === 'card'"
              @click="setDisplayMode('card')"
            >
              <IconLayoutGrid class="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="btn btn-xs px-1.5"
              :class="displayMode === 'list' ? 'bg-raised text-base-content' : 'btn-quiet'"
              :title="t('common.listView')"
              :aria-pressed="displayMode === 'list'"
              @click="setDisplayMode('list')"
            >
              <IconList class="size-3.5" aria-hidden="true" />
            </button>
          </div>
          <button
            v-if="auth.isAuthenticated.value"
            type="button"
            class="btn btn-primary btn-xs"
            @click="showCreateModal = true"
          >
            <IconPlus class="size-3.5" aria-hidden="true" />
            {{ t("realms.createRealm") }}
          </button>
          <a
            v-else
            :href="signInUrl('/realms')"
            class="btn btn-primary btn-xs"
          >
            <IconLogIn class="size-3.5" aria-hidden="true" />
            {{ t("nav.signIn") }}
          </a>
        </template>
      </PageHeader>

      <!-- Tabs (Discover vs My Realms when signed in) -->
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
        <TabBox
          v-if="auth.isAuthenticated.value"
          :tabs="navTabs"
          :active="activeTab"
          :label="t('realms.title')"
          flush
          @select="setTab"
        />
        <p
          v-if="activeTab === 'discover' && publicTotal > 0"
          class="mono-id numeric ml-auto"
        >
          {{ t("realms.publicCount", { count: publicTotal }) }}
        </p>
      </div>

      <!-- Quiet sign-in invitation for guests -->
      <div
        v-if="!auth.isAuthenticated.value"
        class="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-card bg-base-200/55 px-4 py-3"
      >
        <div class="flex min-w-0 items-center gap-3">
          <div class="grid size-8 shrink-0 place-items-center rounded-chip bg-primary/15 text-primary">
            <IconCompass class="size-4" aria-hidden="true" />
          </div>
          <p class="text-[13px] text-dim">
            {{ t("realms.guestDiscoverHint") }}
          </p>
        </div>
        <a :href="signInUrl('/realms')" class="btn btn-quiet btn-xs shrink-0 text-primary">
          <IconLogIn class="size-3.5" aria-hidden="true" />
          {{ t("nav.signIn") }}
        </a>
      </div>

      <!-- DISCOVER TAB (public realms, works unauthorized) -->
      <template v-if="activeTab === 'discover'">
        <form class="mb-4" role="search" @submit.prevent="submitSearch">
          <TextField
            v-model="searchQuery"
            :placeholder="t('realms.searchRealms')"
            :aria-label="t('realms.searchRealms')"
            type="search"
            size="md"
            bare
            :suffix-icon="IconSearch"
            autocomplete="off"
            @input="onSearchInput"
          >
            <template #action>
              <button
                v-if="searchQuery"
                type="button"
                class="field-action"
                :aria-label="t('common.close')"
                @click="clearSearch"
              >
                <IconX class="size-3.5" aria-hidden="true" />
              </button>
            </template>
          </TextField>
        </form>

        <!-- Loading -->
        <ConsolePanel v-if="publicLoading && publicRealms.length === 0" flush>
          <LoadingSkeleton variant="rows" :rows="6" />
        </ConsolePanel>

        <!-- Error -->
        <div
          v-else-if="publicError"
          class="plate flex flex-col items-center gap-3 px-6 py-12 text-center"
        >
          <IconAlertCircle class="size-5 text-error" aria-hidden="true" />
          <p class="text-sm text-dim">{{ publicError }}</p>
          <button type="button" class="btn btn-quiet btn-xs" @click="loadPublicRealms(true)">
            {{ t("realms.retry") }}
          </button>
        </div>

        <!-- Results -->
        <div v-else-if="publicRealms.length > 0" class="plate overflow-hidden">
          <div
            v-if="displayMode === 'card'"
            class="grid gap-3.5 p-3.5 sm:grid-cols-2 sm:p-4"
            :class="publicLoading ? 'opacity-70' : ''"
          >
            <RealmListTile
              v-for="realm in publicRealms"
              :key="realm.id"
              :realm="realm"
            />
          </div>

          <div
            v-else
            class="space-y-1 p-2 sm:p-3"
            :class="publicLoading ? 'opacity-70' : ''"
          >
            <RealmListRow
              v-for="realm in publicRealms"
              :key="realm.id"
              :realm="realm"
            />
          </div>

          <!-- Pagination -->
          <div
            ref="loadMoreSentinel"
            class="flex min-h-12 flex-col items-center justify-center gap-2 px-4 py-4"
          >
            <span v-if="publicLoading" class="mono-id">
              {{ t("common.loading") }}
            </span>
            <button
              v-else-if="hasMorePublic"
              type="button"
              class="btn btn-quiet btn-xs"
              @click="loadMorePublic"
            >
              {{ t("common.loadMore") }}
            </button>
            <p v-else class="mono-id">
              {{ t("realms.noMore") }}
            </p>
          </div>
        </div>

        <!-- Empty discover -->
        <div v-else class="plate overflow-hidden">
          <div class="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <div class="grid size-10 place-items-center rounded-chip bg-base-200/70">
              <IconSearch class="size-5 text-faint" aria-hidden="true" />
            </div>
            <p class="text-[14px] font-semibold text-base-content">
              {{ t("realms.noDiscoverResults") }}
            </p>
            <p class="voice max-w-sm text-[13px]">
              {{ t("realms.noDiscoverResultsDesc") }}
            </p>
            <button
              v-if="searchQuery"
              type="button"
              class="btn btn-quiet btn-xs mt-1"
              @click="clearSearch"
            >
              {{ t("realms.clearSearch") }}
            </button>
          </div>
        </div>
      </template>

      <!-- MY REALMS TAB (authenticated) -->
      <template v-else>
        <!-- Loading -->
        <ConsolePanel v-if="joinedLoading && joinedRealms.length === 0" flush>
          <LoadingSkeleton variant="rows" :rows="5" />
        </ConsolePanel>

        <!-- Error -->
        <div
          v-else-if="joinedError"
          class="plate flex flex-col items-center gap-3 px-6 py-12 text-center"
        >
          <IconAlertCircle class="size-5 text-error" aria-hidden="true" />
          <p class="text-sm text-dim">{{ joinedError }}</p>
        </div>

        <!-- Joined Realms -->
        <div v-else-if="joinedRealms.length > 0" class="plate overflow-hidden">
          <div
            v-if="displayMode === 'card'"
            class="grid gap-3.5 p-3.5 sm:grid-cols-2 sm:p-4"
          >
            <RealmListTile
              v-for="realm in joinedRealms"
              :key="realm.id"
              :realm="realm"
            />
          </div>

          <div v-else class="space-y-1 p-2 sm:p-3">
            <RealmListRow
              v-for="realm in joinedRealms"
              :key="realm.id"
              :realm="realm"
            />
          </div>
        </div>

        <!-- Empty joined -->
        <div v-else class="plate overflow-hidden">
          <div class="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <div class="grid size-10 place-items-center rounded-chip bg-base-200/70">
              <IconUsers class="size-5 text-faint" aria-hidden="true" />
            </div>
            <p class="text-[14px] font-semibold text-base-content">
              {{ t("realms.emptyTitle") }}
            </p>
            <p class="voice max-w-sm text-[13px]">
              {{ t("realms.emptyDesc") }}
            </p>
            <div class="mt-2 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                class="btn btn-primary btn-xs"
                @click="setTab('discover')"
              >
                <IconCompass class="size-3.5" aria-hidden="true" />
                {{ t("realms.discoverTab") }}
              </button>
              <button
                type="button"
                class="btn btn-quiet btn-xs"
                @click="showCreateModal = true"
              >
                <IconPlus class="size-3.5" aria-hidden="true" />
                {{ t("realms.createYourFirst") }}
              </button>
            </div>
          </div>
        </div>
      </template>

      <RealmCreateModal
        v-model="showCreateModal"
        @created="handleRealmCreated"
      />
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { Realm } from "~/types/realm";
import { fetchPublicRealms, fetchRealms, signInUrl } from "~/utils/api";
import { useIntersectionObserver } from "@vueuse/core";
import {
  IconPlus,
  IconLogIn,
  IconAlertCircle,
  IconUsers,
  IconLayoutGrid,
  IconList,
  IconSearch,
  IconX,
  IconCompass,
} from "#components";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const auth = useAuth();

defineOgImage("UniOgImage", {
  title: t("realms.title"),
  description: t("realms.seoDescription"),
});

useSolarSeo({
  title: t("realms.title"),
  description: t("realms.seoDescription"),
  breadcrumbs: [
    { name: "Home", item: "https://solian.app" },
    { name: t("realms.title"), item: "https://solian.app/realms" },
  ],
});

type RealmTab = "discover" | "joined";

const navTabs = computed(() => [
  { key: "discover", label: t("realms.discoverTab") },
  { key: "joined", label: t("realms.myRealmsTab") },
]);

const activeTab = ref<RealmTab>(
  route.query.tab === "joined" && auth.isAuthenticated.value ? "joined" : "discover",
);

const showCreateModal = ref(false);

const DISPLAY_KEY = "realm_display_mode";
const displayMode = ref<"card" | "list">("card");

function loadDisplayMode() {
  if (!import.meta.client) return;
  try {
    const stored = localStorage.getItem(DISPLAY_KEY);
    if (stored === "list" || stored === "card") displayMode.value = stored;
  } catch {
    // ignore
  }
}

function setDisplayMode(mode: "card" | "list") {
  displayMode.value = mode;
  try {
    localStorage.setItem(DISPLAY_KEY, mode);
  } catch {
    // ignore
  }
}

// Public realms discovery state
const PAGE_SIZE = 20;
const searchQuery = ref(typeof route.query.q === "string" ? route.query.q : "");
const publicRealms = ref<Realm[]>([]);
const publicTotal = ref(0);
const publicOffset = ref(0);
const publicLoading = ref(false);
const publicError = ref<string | null>(null);
const hasMorePublic = computed(() => publicRealms.value.length < publicTotal.value);
const loadMoreSentinel = ref<HTMLElement | null>(null);

let searchTimer: ReturnType<typeof setTimeout> | null = null;

async function loadPublicRealms(reset = false) {
  if (publicLoading.value && !reset) return;
  publicLoading.value = true;
  publicError.value = null;
  const nextOffset = reset ? 0 : publicOffset.value;
  try {
    const res = await fetchPublicRealms(PAGE_SIZE, nextOffset, searchQuery.value);
    if (reset) {
      publicRealms.value = res.realms;
      publicOffset.value = res.realms.length;
    } else {
      const existingIds = new Set(publicRealms.value.map((r) => r.id));
      const fresh = res.realms.filter((r) => !existingIds.has(r.id));
      publicRealms.value = [...publicRealms.value, ...fresh];
      publicOffset.value += res.realms.length;
    }
    publicTotal.value = res.total;
  } catch (err) {
    publicError.value = err instanceof Error ? err.message : t("realms.failedToLoad");
  } finally {
    publicLoading.value = false;
  }
}

function loadMorePublic() {
  if (!hasMorePublic.value || publicLoading.value) return;
  loadPublicRealms(false);
}

function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    syncQueryParam();
    loadPublicRealms(true);
  }, 300);
}

function submitSearch() {
  if (searchTimer) clearTimeout(searchTimer);
  syncQueryParam();
  loadPublicRealms(true);
}

function clearSearch() {
  searchQuery.value = "";
  syncQueryParam();
  loadPublicRealms(true);
}

function syncQueryParam() {
  const nextQuery: Record<string, string> = {};
  if (activeTab.value === "joined") nextQuery.tab = "joined";
  if (searchQuery.value.trim()) nextQuery.q = searchQuery.value.trim();
  router.replace({ query: nextQuery });
}

// Joined realms state
const joinedRealms = ref<Realm[]>([]);
const joinedLoading = ref(false);
const joinedLoaded = ref(false);
const joinedError = ref<string | null>(null);

async function loadJoinedRealms() {
  if (!auth.isAuthenticated.value || joinedLoading.value) return;
  joinedLoading.value = true;
  joinedError.value = null;
  try {
    joinedRealms.value = await fetchRealms();
    joinedLoaded.value = true;
  } catch (err) {
    joinedError.value = err instanceof Error ? err.message : t("realms.failedToLoad");
  } finally {
    joinedLoading.value = false;
  }
}

function setTab(key: string) {
  const next = key === "joined" && auth.isAuthenticated.value ? "joined" : "discover";
  activeTab.value = next;
  syncQueryParam();
  if (next === "joined" && !joinedLoaded.value) {
    loadJoinedRealms();
  }
}

useIntersectionObserver(
  loadMoreSentinel,
  (entries) => {
    const isIntersecting = entries[0]?.isIntersecting ?? false;
    if (
      isIntersecting &&
      activeTab.value === "discover" &&
      hasMorePublic.value &&
      !publicLoading.value &&
      publicRealms.value.length > 0
    ) {
      loadMorePublic();
    }
  },
  { rootMargin: "240px" },
);

onMounted(() => {
  loadDisplayMode();
  loadPublicRealms(true);
  if (auth.isAuthenticated.value && activeTab.value === "joined") {
    loadJoinedRealms();
  }
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});

function handleRealmCreated(newRealm: Realm) {
  joinedRealms.value.unshift(newRealm);
  if (newRealm.isPublic) {
    publicRealms.value.unshift(newRealm);
    publicTotal.value += 1;
  }
  navigateTo(`/realms/${newRealm.slug}`);
}
</script>
