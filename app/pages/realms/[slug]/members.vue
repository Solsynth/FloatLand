<template>
  <NuxtLayout name="app">
    <div class="page-measure min-w-0">
      <!-- Loading -->
      <ConsolePanel v-if="status === 'pending'" flush>
        <LoadingSkeleton variant="rows" :rows="6" />
      </ConsolePanel>

      <!-- Not Found -->
      <div v-else-if="notFound" class="plate flex flex-col items-center gap-3 px-6 py-16 text-center">
        <div class="grid size-11 place-items-center rounded-chip bg-base-200/70">
          <IconUsers class="size-5 text-faint" aria-hidden="true" />
        </div>
        <h1 class="title text-lg text-base-content">{{ t("realms.notFound") }}</h1>
        <p class="voice max-w-sm text-[13px]">{{ t("realms.notFoundDesc") }}</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="plate flex flex-col items-center gap-3 px-6 py-14 text-center">
        <IconAlertCircle class="size-5 text-error" aria-hidden="true" />
        <p class="text-[13.5px] text-dim">{{ error }}</p>
      </div>

      <!-- Members directory -->
      <div v-else-if="realm" class="space-y-5">
        <!-- Back + Header -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex min-w-0 items-center gap-3">
            <NuxtLink
              :to="`/realms/${realm.slug}`"
              class="btn btn-quiet btn-xs btn-square shrink-0"
              :aria-label="t('realms.backToRealm')"
            >
              <IconArrowLeft class="size-4" aria-hidden="true" />
            </NuxtLink>
            <div class="min-w-0">
              <h1 class="title truncate text-xl text-base-content sm:text-2xl">
                {{ realm.name }}
              </h1>
              <p class="mono-id mt-0.5 numeric">
                {{ t("realms.membersCount", { count: total.toLocaleString() }) }}
              </p>
            </div>
          </div>
        </div>

        <!-- Search & Role filter -->
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form class="min-w-0 flex-1" role="search" @submit.prevent="reloadMembers">
            <TextField
              v-model="searchQuery"
              :placeholder="t('realms.searchMembers')"
              :aria-label="t('realms.searchMembers')"
              type="search"
              size="sm"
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

          <TabBox
            :tabs="roleTabs"
            :active="roleFilter"
            :label="t('realms.allRoles')"
            flush
            @select="(k) => (roleFilter = k)"
          />
        </div>

        <!-- Members grid -->
        <div v-if="filteredMembers.length > 0" class="plate overflow-hidden">
          <div
            class="grid gap-3 p-3.5 sm:grid-cols-2 sm:p-4"
            :class="isLoading ? 'opacity-70' : ''"
          >
            <div
              v-for="member in filteredMembers"
              :key="member.id || member.accountId"
              class="flex items-start gap-3 rounded-card bg-base-200/60 p-3.5 transition-colors hover:bg-base-200"
            >
              <!-- Avatar -->
              <NuxtLink
                :to="member.account?.name ? `/@${member.account.name}` : '#'"
                class="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-base-300"
              >
                <FileImage
                  v-if="member.account?.profile?.picture"
                  :file="member.account.profile.picture"
                  :alt="memberDisplayName(member)"
                  class="h-full w-full object-cover"
                  loading="lazy"
                />
                <div
                  v-else
                  class="grid h-full w-full place-items-center bg-primary/20 text-xs font-bold text-primary"
                >
                  {{ getInitials(memberDisplayName(member)) }}
                </div>
              </NuxtLink>

              <!-- Info -->
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-1.5">
                  <NuxtLink
                    :to="member.account?.name ? `/@${member.account.name}` : '#'"
                    class="truncate text-[14px] font-bold text-base-content hover:underline"
                  >
                    {{ memberDisplayName(member) }}
                  </NuxtLink>
                  <span
                    class="chip !py-0 text-[10.5px]"
                    :class="getRoleChipClass(member.role)"
                  >
                    {{ getRoleLabel(member.role) }}
                  </span>
                  <span
                    v-if="member.label"
                    class="chip !py-0 text-[10.5px]"
                    :style="getLabelStyle(member.label)"
                  >
                    {{ member.label.name }}
                  </span>
                </div>

                <p v-if="member.account?.name" class="mono-id mt-0.5 truncate">
                  @{{ member.account.name }}
                </p>

                <!-- eslint-disable vue/no-v-html -->
                <div
                  v-if="member.bio"
                  class="markdown markdown-compact mt-1.5 line-clamp-2 text-[12.5px] text-dim"
                  v-html="renderMarkdown(member.bio)"
                />
                <!-- eslint-enable vue/no-v-html -->

                <div class="mono-id mt-2 flex items-center gap-2.5 numeric text-[11px]">
                  <span class="inline-flex items-center gap-1">
                    <IconZap class="size-3 text-primary" aria-hidden="true" />
                    {{ t("realms.lv", { level: member.level }) }}
                  </span>
                  <span v-if="member.experience > 0">
                    {{ t("realms.xp", { xp: member.experience.toLocaleString() }) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div class="flex min-h-12 items-center justify-center px-4 py-4">
            <span v-if="isLoading" class="mono-id">{{ t("common.loading") }}</span>
            <button
              v-else-if="hasMore"
              type="button"
              class="btn btn-quiet btn-xs"
              @click="loadMore"
            >
              {{ t("common.loadMore") }}
            </button>
            <p v-else-if="members.length > 10" class="mono-id">
              {{ t("realms.noMoreMembers") }}
            </p>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="plate flex flex-col items-center gap-3 px-6 py-14 text-center">
          <div class="grid size-10 place-items-center rounded-chip bg-base-200/70">
            <IconSearch class="size-5 text-faint" aria-hidden="true" />
          </div>
          <h2 class="text-[14px] font-bold text-base-content">
            {{ t("realms.noMembersFound") }}
          </h2>
          <p class="voice max-w-sm text-[13px]">
            {{ t("realms.noMembersHint") }}
          </p>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { Realm, RealmMember, RealmLabel } from "~/types/realm";
import { fetchRealm, fetchRealmMembers, ApiError } from "~/utils/api";
import { renderMarkdown } from "~/utils/markdown";
import {
  IconUsers,
  IconAlertCircle,
  IconArrowLeft,
  IconSearch,
  IconX,
  IconZap,
} from "#components";

const { t } = useI18n();
const route = useRoute();
const realmSlug = computed(() => route.params.slug as string);

const realm = ref<Realm | null>(null);
const members = ref<RealmMember[]>([]);
const notFound = ref(false);
const error = ref<string | null>(null);
const isLoading = ref(false);
const total = ref(0);
const offset = ref(0);
const hasMore = ref(false);
const searchQuery = ref("");
const roleFilter = ref("all");

const seoTitle = ref("");
const seoDescription = ref("");

defineOgImage("UniOgImage", {
  title: computed(() => seoTitle.value || "Solar Network"),
  description: computed(() => seoDescription.value || ""),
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
        seoTitle.value ? `${seoTitle.value} • Solar Network` : "Solar Network",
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

const status = computed(() =>
  realm.value ? "success" : error.value || notFound.value ? "error" : "pending",
);

const roleTabs = computed(() => [
  { key: "all", label: t("realms.allRoles") },
  { key: "owner", label: t("realms.roleOwner") },
  { key: "mod", label: t("realms.roleModerator") },
  { key: "member", label: t("realms.roleMember") },
]);

const filteredMembers = computed(() => {
  if (roleFilter.value === "all") return members.value;
  return members.value.filter((m) => {
    if (roleFilter.value === "owner") return m.role >= 100;
    if (roleFilter.value === "mod") return m.role >= 50 && m.role < 100;
    return m.role < 50;
  });
});

function memberDisplayName(member: RealmMember): string {
  return (
    member.nick ||
    member.account?.nick ||
    member.account?.name ||
    "?"
  );
}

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

/** Solian role scale: >=100 owner, >=50 moderator, else member */
function getRoleLabel(role: number): string {
  if (role >= 100) return t("realms.roleOwner");
  if (role >= 50) return t("realms.roleModerator");
  return t("realms.roleMember");
}

function getRoleChipClass(role: number): string {
  if (role >= 100) return "chip-active";
  if (role >= 50) return "text-warning";
  return "";
}

function getLabelStyle(label: RealmLabel): Record<string, string | undefined> {
  return {
    backgroundColor: label.color ? `${label.color}22` : undefined,
    color: label.color || undefined,
  };
}

let searchTimer: ReturnType<typeof setTimeout> | null = null;

function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    reloadMembers();
  }, 300);
}

function clearSearch() {
  searchQuery.value = "";
  reloadMembers();
}

async function reloadMembers() {
  if (!realmSlug.value) return;
  isLoading.value = true;
  error.value = null;
  offset.value = 0;

  try {
    const result = await fetchRealmMembers(realmSlug.value, 50, 0, {
      accountName: searchQuery.value.trim() || undefined,
    });
    members.value = result.members;
    total.value = result.total;
    offset.value = result.members.length;
    hasMore.value = result.members.length < result.total;
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : t("realms.failedToLoadMembers");
  } finally {
    isLoading.value = false;
  }
}

async function loadMore() {
  if (!hasMore.value || isLoading.value) return;
  isLoading.value = true;

  try {
    const result = await fetchRealmMembers(realmSlug.value, 50, offset.value, {
      accountName: searchQuery.value.trim() || undefined,
    });
    const more = result.members;
    members.value = [...members.value, ...more];
    offset.value += more.length;
    hasMore.value = members.value.length < result.total;
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : t("realms.failedToLoadMembers");
  } finally {
    isLoading.value = false;
  }
}

onMounted(async () => {
  try {
    const realmData = await fetchRealm(realmSlug.value);
    realm.value = realmData;
    await reloadMembers();
    seoTitle.value = t("realms.membersTitle", { name: realmData.name });
    seoDescription.value = t("realms.seoMembersDescription", {
      name: realmData.name,
    });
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

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
