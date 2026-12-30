<template>
  <NuxtLayout name="app">
    <!-- Not found -->
    <div v-if="notFound" class="page-measure">
      <div class="plate flex flex-col items-center gap-3 px-6 py-16 text-center">
        <div class="grid size-11 place-items-center rounded-chip bg-base-200/70">
          <IconUsers class="size-5 text-faint" aria-hidden="true" />
        </div>
        <h1 class="title text-lg text-base-content">{{ t("realms.notFound") }}</h1>
        <p class="voice max-w-sm text-[13px]">{{ t("realms.notFoundDesc") }}</p>
        <NuxtLink to="/realms" class="btn btn-primary btn-xs mt-1">
          {{ t("realms.discoverTab") }}
        </NuxtLink>
      </div>
    </div>

    <!-- Error / loading skeleton -->
    <div v-else-if="!realm" class="page-measure">
      <ConsolePanel v-if="!error" flush>
        <LoadingSkeleton variant="feed" :rows="3" />
      </ConsolePanel>
      <div v-else class="plate flex flex-col items-center gap-3 px-6 py-14 text-center">
        <IconAlertCircle class="size-5 text-error" aria-hidden="true" />
        <p class="text-[13.5px] text-dim">{{ error || t("realms.failedToLoad") }}</p>
      </div>
    </div>

    <!-- Realm 2-column layout -->
    <div
      v-else
      class="grid min-w-0 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-x-6"
    >
      <div class="min-w-0 space-y-4">
        <!-- Full Hero Plate (Realm overview page) -->
        <section v-if="!compactHeader" class="plate overflow-hidden">
          <div class="relative h-36 w-full overflow-hidden bg-base-200 sm:h-48">
            <FileImage
              v-if="backgroundUrl"
              :file="backgroundUrl"
              :alt="`${displayName} background`"
              class="h-full w-full object-cover"
            />
            <div
              v-else
              class="h-full w-full bg-gradient-to-br from-primary/20 via-base-200 to-base-300"
            />
            <div
              class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent"
            />
          </div>

          <div class="relative px-4 pb-5 pt-0 sm:px-6">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
              <!-- Realm emblem -->
              <div
                class="-mt-11 h-20 w-20 shrink-0 overflow-hidden rounded-card bg-base-300 ring-4 ring-raised sm:-mt-12 sm:h-24 sm:w-24"
              >
                <FileImage
                  v-if="avatarUrl"
                  :file="avatarUrl"
                  :alt="displayName"
                  class="h-full w-full object-cover"
                />
                <div
                  v-else
                  class="flex h-full w-full items-center justify-center bg-primary/20 text-xl font-bold text-primary sm:text-2xl"
                >
                  {{ getInitials(displayName) }}
                </div>
              </div>

              <!-- Title + handle -->
              <div class="min-w-0 flex-1 sm:pt-3.5">
                <div class="flex flex-wrap items-center gap-2">
                  <h1 class="title truncate text-xl text-base-content sm:text-2xl">
                    {{ displayName }}
                  </h1>
                  <span
                    v-if="realm.verification"
                    class="chip chip-active !px-2.5 !py-0.5 gap-1"
                  >
                    <IconShieldCheck class="size-3" aria-hidden="true" />
                    {{ realm.verification.title || t("realms.verified") }}
                  </span>
                </div>
                <p class="mono-id mt-0.5 truncate">@{{ realm.slug }}</p>
              </div>

              <!-- Primary CTA & stats -->
              <div class="flex shrink-0 flex-wrap items-center gap-2 sm:ml-auto sm:pt-3.5">
                <button
                  v-if="realm.isPublic && !isMember && auth.isAuthenticated.value"
                  type="button"
                  class="btn btn-primary btn-sm"
                  :disabled="isJoining"
                  @click="emit('join')"
                >
                  <IconLoader v-if="isJoining" class="size-3.5 animate-spin" aria-hidden="true" />
                  <IconUserPlus v-else class="size-3.5" aria-hidden="true" />
                  {{ t("realms.joinRealm") }}
                </button>
                <a
                  v-else-if="realm.isPublic && !auth.isAuthenticated.value"
                  :href="signInUrl(route.fullPath)"
                  class="btn btn-primary btn-sm"
                >
                  <IconLogIn class="size-3.5" aria-hidden="true" />
                  {{ t("realms.signInToJoin") }}
                </a>
                <span
                  v-else-if="isMember"
                  class="chip !bg-base-200 !px-3 !py-1.5 text-xs font-semibold text-base-content"
                >
                  <IconCheck class="size-3.5 text-success" aria-hidden="true" />
                  {{ t("realms.joined") }}
                </span>

                <NuxtLink
                  :to="`/realms/${realm.slug}/members`"
                  class="rounded-card bg-base-200/80 px-3 py-1.5 text-center transition-colors hover:bg-base-200"
                >
                  <div class="text-sm font-bold numeric text-base-content">
                    {{ memberCount.toLocaleString() }}
                  </div>
                  <div class="text-[11px] text-faint">
                    {{ t("realms.members") }}
                  </div>
                </NuxtLink>
                <div
                  v-if="postsCount !== null"
                  class="rounded-card bg-base-200/80 px-3 py-1.5 text-center"
                >
                  <div class="text-sm font-bold numeric text-base-content">
                    {{ postsCount.toLocaleString() }}
                  </div>
                  <div class="text-[11px] text-faint">
                    {{ t("realms.posts") }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Description + metadata -->
            <div class="mt-4 space-y-3">
              <p
                v-if="realm.description"
                class="voice max-w-2xl whitespace-pre-line text-[13.5px]"
              >
                {{ realm.description }}
              </p>
              <p v-else class="text-[13px] text-faint">
                {{ t("realms.noDescription") }}
              </p>

              <div class="flex flex-wrap gap-1.5">
                <span class="chip !bg-base-200/80 text-[11.5px]">
                  <IconUsers v-if="realm.isCommunity" class="size-3" aria-hidden="true" />
                  <IconBuilding2 v-else class="size-3" aria-hidden="true" />
                  {{
                    realm.isCommunity
                      ? t("realms.community")
                      : t("realms.organization")
                  }}
                </span>
                <span
                  class="chip text-[11.5px]"
                  :class="
                    realm.isPublic
                      ? '!bg-success/12 text-success'
                      : '!bg-warning/15 text-warning'
                  "
                >
                  <IconGlobe v-if="realm.isPublic" class="size-3" aria-hidden="true" />
                  <IconLock v-else class="size-3" aria-hidden="true" />
                  {{
                    realm.isPublic
                      ? t("realms.realmPublic")
                      : t("realms.realmPrivate")
                  }}
                </span>
                <span
                  v-if="realm.boostLevel > 0"
                  class="chip chip-active text-[11.5px]"
                >
                  <IconRocket class="size-3" aria-hidden="true" />
                  {{ t("realms.lv", { level: realm.boostLevel }) }}
                </span>
              </div>

              <div
                v-if="realm.verification?.description"
                class="rounded-card bg-primary/10 px-3.5 py-2.5"
              >
                <p class="text-[13px] font-semibold text-primary">
                  {{ realm.verification.title || t("realms.verified") }}
                </p>
                <p class="mt-0.5 text-[12px] text-dim">
                  {{ realm.verification.description }}
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- Compact Realm Header Plate (Members & Chat preview sub-pages) -->
        <section v-else class="plate overflow-hidden">
          <div class="relative h-20 w-full overflow-hidden bg-base-200 sm:h-24">
            <FileImage
              v-if="backgroundUrl"
              :file="backgroundUrl"
              :alt="`${displayName} background`"
              class="h-full w-full object-cover"
            />
            <div
              v-else
              class="h-full w-full bg-gradient-to-br from-primary/20 via-base-200 to-base-300"
            />
            <div
              class="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/35 to-transparent"
            />
          </div>

          <div class="relative px-4 pb-3.5 pt-0 sm:px-5">
            <div class="flex flex-wrap items-center gap-3 sm:gap-4">
              <!-- Compact emblem -->
              <NuxtLink
                :to="`/realms/${realm.slug}`"
                class="-mt-8 h-14 w-14 shrink-0 overflow-hidden rounded-card bg-base-300 ring-4 ring-raised transition-opacity hover:opacity-90 sm:-mt-9 sm:h-16 sm:w-16"
              >
                <FileImage
                  v-if="avatarUrl"
                  :file="avatarUrl"
                  :alt="displayName"
                  class="h-full w-full object-cover"
                />
                <div
                  v-else
                  class="flex h-full w-full items-center justify-center bg-primary/20 text-base font-bold text-primary sm:text-lg"
                >
                  {{ getInitials(displayName) }}
                </div>
              </NuxtLink>

              <!-- Title + handle -->
              <div class="min-w-0 flex-1 pt-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <NuxtLink
                    :to="`/realms/${realm.slug}`"
                    class="title truncate text-base text-base-content hover:underline sm:text-lg"
                  >
                    {{ displayName }}
                  </NuxtLink>
                  <span
                    v-if="realm.verification"
                    class="chip chip-active !px-2 !py-0 gap-1 text-[10.5px]"
                  >
                    <IconShieldCheck class="size-3" aria-hidden="true" />
                    {{ realm.verification.title || t("realms.verified") }}
                  </span>
                </div>
                <p class="mono-id truncate">
                  @{{ realm.slug }}
                  <span v-if="memberCount > 0">
                    · {{ t("realms.membersCount", { count: memberCount.toLocaleString() }) }}
                  </span>
                </p>
              </div>

              <!-- CTA -->
              <div class="flex shrink-0 items-center gap-2 pt-2 sm:ml-auto">
                <button
                  v-if="realm.isPublic && !isMember && auth.isAuthenticated.value"
                  type="button"
                  class="btn btn-primary btn-xs"
                  :disabled="isJoining"
                  @click="emit('join')"
                >
                  <IconLoader v-if="isJoining" class="size-3.5 animate-spin" aria-hidden="true" />
                  <IconUserPlus v-else class="size-3.5" aria-hidden="true" />
                  {{ t("realms.joinRealm") }}
                </button>
                <a
                  v-else-if="realm.isPublic && !auth.isAuthenticated.value"
                  :href="signInUrl(route.fullPath)"
                  class="btn btn-primary btn-xs"
                >
                  <IconLogIn class="size-3.5" aria-hidden="true" />
                  {{ t("realms.signInToJoin") }}
                </a>
                <span
                  v-else-if="isMember"
                  class="chip !bg-base-200 !px-2.5 !py-1 text-[11.5px] font-semibold text-base-content"
                >
                  <IconCheck class="size-3 text-success" aria-hidden="true" />
                  {{ t("realms.joined") }}
                </span>
              </div>
            </div>

            <!-- Unified realm sub-navigation -->
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft/70 pt-3">
              <TabBox
                :tabs="realmNavTabs"
                :active="activeTab"
                :label="displayName"
                flush
              />
              <slot name="header-extra" />
            </div>
          </div>
        </section>

        <!-- Post-join Solian app guide -->
        <SolianAppGuide
          v-if="justJoined"
          :title="t('realms.joinedGuideTitle', { name: displayName })"
          :description="t('realms.joinedGuideDesc')"
          :app-url="appDeepLink"
          dismissible
          @dismiss="justJoined = false"
        />

        <!-- Mobile sidebar strip -->
        <div class="xl:hidden">
          <RealmSidebar
            :realm-slug="realm.slug"
            :is-member="isMember"
            :membership="membership"
            :member-count="memberCount"
            :active-tab="activeTab"
            :handle-chats-locally="handleChatsLocally"
            @open-chats="emit('openChats')"
          />
        </div>

        <!-- Main page content -->
        <slot />
      </div>

      <!-- Desktop right rail (20rem) -->
      <aside class="hidden w-full self-start sticky top-20 xl:block">
        <RealmSidebar
          :realm-slug="realm.slug"
          :is-member="isMember"
          :membership="membership"
          :member-count="memberCount"
          :active-tab="activeTab"
          :handle-chats-locally="handleChatsLocally"
          @open-chats="emit('openChats')"
        />
      </aside>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { Realm, RealmMember } from "~/types/realm";
import { signInUrl } from "~/utils/api";
import {
  IconUsers,
  IconAlertCircle,
  IconShieldCheck,
  IconLoader,
  IconUserPlus,
  IconLogIn,
  IconCheck,
  IconBuilding2,
  IconGlobe,
  IconLock,
  IconRocket,
} from "#components";

const props = withDefaults(
  defineProps<{
    realm: Realm | null;
    memberCount?: number;
    postsCount?: number | null;
    isMember?: boolean;
    membership?: RealmMember | null;
    isJoining?: boolean;
    activeTab?: "posts" | "chats" | "members";
    compactHeader?: boolean;
    handleChatsLocally?: boolean;
    notFound?: boolean;
    error?: string | null;
  }>(),
  {
    memberCount: 0,
    postsCount: null,
    isMember: false,
    membership: null,
    isJoining: false,
    activeTab: "posts",
    compactHeader: false,
    handleChatsLocally: false,
    notFound: false,
    error: null,
  },
);

const emit = defineEmits<{
  join: [];
  openChats: [];
}>();

const { t } = useI18n();
const route = useRoute();
const auth = useAuth();

const displayName = computed(() => props.realm?.name || "Unknown Realm");
const avatarUrl = computed(() => props.realm?.picture ?? null);
const backgroundUrl = computed(() => props.realm?.background ?? null);
const appDeepLink = computed(() =>
  props.realm?.slug
    ? `solian://realms/${encodeURIComponent(props.realm.slug)}`
    : undefined,
);

const justJoined = ref(false);
const sawJoining = ref(false);

watch(
  () => props.isJoining,
  (joining) => {
    if (joining) sawJoining.value = true;
  },
);

watch(
  () => props.isMember,
  (member, prev) => {
    if (member && !prev && sawJoining.value) {
      justJoined.value = true;
      sawJoining.value = false;
    }
  },
);

watch(
  () => props.realm?.slug,
  () => {
    justJoined.value = false;
    sawJoining.value = false;
  },
);

const realmNavTabs = computed(() => {
  const slug = props.realm?.slug;
  if (!slug) return [];
  return [
    { key: "posts", label: t("realms.postsTab"), to: `/realms/${slug}` },
    { key: "chats", label: t("realms.chatsTab"), to: `/realms/${slug}?tab=chats` },
    { key: "members", label: t("realms.membersLink"), to: `/realms/${slug}/members` },
  ];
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
</script>
