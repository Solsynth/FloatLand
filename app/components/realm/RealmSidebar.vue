<template>
  <div class="w-full space-y-3">
    <!-- Mobile horizontal strip -->
    <div
      class="flex gap-2 overflow-x-auto pb-1 xl:hidden scrollbar-none"
    >
      <div class="w-44 shrink-0 rounded-card bg-raised p-3">
        <div class="mb-1 flex items-center gap-1.5">
          <IconRocket class="size-3.5 text-primary" aria-hidden="true" />
          <span class="text-xs font-semibold text-base-content">
            {{ t("realms.lv", { level: boostStatus?.boostLevel ?? 0 }) }}
          </span>
        </div>
        <div v-if="boostStatus" class="text-sm font-bold numeric text-base-content">
          {{ boostStatus.boostPoints.toLocaleString() }}
          <span class="text-xs font-normal text-faint">{{ t("realms.points") }}</span>
        </div>
        <div v-else class="text-xs text-faint">
          {{ t("realms.boostStatus") }}
        </div>
      </div>

      <NuxtLink
        :to="`/realms/${realmSlug}`"
        class="flex w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-card bg-raised p-3 transition-colors hover:bg-base-200"
        :class="activeTab === 'posts' ? 'ring-1 ring-primary/40 text-primary' : ''"
      >
        <IconNewspaper class="size-4" :class="activeTab === 'posts' ? 'text-primary' : 'text-dim'" aria-hidden="true" />
        <span class="text-xs font-medium text-base-content">{{ t("realms.postsTab") }}</span>
      </NuxtLink>

      <NuxtLink
        :to="`/realms/${realmSlug}/members`"
        class="flex w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-card bg-raised p-3 transition-colors hover:bg-base-200"
        :class="activeTab === 'members' ? 'ring-1 ring-primary/40 text-primary' : ''"
      >
        <IconUsers class="size-4" :class="activeTab === 'members' ? 'text-primary' : 'text-dim'" aria-hidden="true" />
        <span class="text-xs font-medium text-base-content">{{ t("realms.membersLink") }}</span>
      </NuxtLink>

      <button
        type="button"
        class="flex w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-card bg-raised p-3 transition-colors hover:bg-base-200"
        :class="activeTab === 'chats' ? 'ring-1 ring-primary/40 text-primary' : ''"
        @click="handleOpenChats"
      >
        <IconMessageSquare class="size-4" :class="activeTab === 'chats' ? 'text-primary' : 'text-dim'" aria-hidden="true" />
        <span class="text-xs font-medium text-base-content">{{ t("realms.chatsTab") }}</span>
      </button>

      <button
        type="button"
        class="flex w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-card bg-raised p-3 transition-colors hover:bg-base-200"
        @click="copyInviteLink"
      >
        <IconCheck v-if="showInviteCopied" class="size-4 text-success" aria-hidden="true" />
        <IconUserPlus v-else class="size-4 text-dim" aria-hidden="true" />
        <span class="text-xs font-medium text-base-content">
          {{ showInviteCopied ? t("realms.copied") : t("realms.inviteBtn") }}
        </span>
      </button>

      <button
        type="button"
        class="flex w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-card bg-raised p-3 transition-colors hover:bg-base-200"
        @click="copyRealmLink"
      >
        <IconCheck v-if="showCopied" class="size-4 text-success" aria-hidden="true" />
        <IconLink v-else class="size-4 text-dim" aria-hidden="true" />
        <span class="text-xs font-medium text-base-content">
          {{ showCopied ? t("realms.copied") : t("realms.shareRealm") }}
        </span>
      </button>
    </div>

    <!-- Desktop rail plates -->
    <div class="hidden space-y-3 xl:block">
      <!-- Quick navigation -->
      <div class="plate overflow-hidden">
        <div class="px-4 pb-2 pt-3.5">
          <h3 class="text-[13px] font-bold text-base-content">
            {{ t("realms.quickLinks") }}
          </h3>
        </div>
        <div class="space-y-0.5 p-2 pt-0">
          <NuxtLink
            :to="`/realms/${realmSlug}`"
            class="flex items-center gap-2.5 rounded-chip px-2.5 py-2 text-[13px] transition-colors hover:bg-base-200"
            :class="activeTab === 'posts' ? 'bg-base-200/80 font-semibold text-base-content' : 'text-base-content/90'"
          >
            <IconNewspaper class="size-4" :class="activeTab === 'posts' ? 'text-primary' : 'text-faint'" aria-hidden="true" />
            <span class="flex-1">{{ t("realms.postsTab") }}</span>
          </NuxtLink>
          <NuxtLink
            :to="`/realms/${realmSlug}/members`"
            class="flex items-center gap-2.5 rounded-chip px-2.5 py-2 text-[13px] transition-colors hover:bg-base-200"
            :class="activeTab === 'members' ? 'bg-base-200/80 font-semibold text-base-content' : 'text-base-content/90'"
          >
            <IconUsers class="size-4" :class="activeTab === 'members' ? 'text-primary' : 'text-faint'" aria-hidden="true" />
            <span class="flex-1">{{ t("realms.membersLink") }}</span>
            <span v-if="memberCount > 0" class="mono-id numeric">
              {{ memberCount.toLocaleString() }}
            </span>
          </NuxtLink>
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-chip px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-base-200"
            :class="activeTab === 'chats' ? 'bg-base-200/80 font-semibold text-base-content' : 'text-base-content/90'"
            @click="handleOpenChats"
          >
            <IconMessageSquare class="size-4" :class="activeTab === 'chats' ? 'text-primary' : 'text-faint'" aria-hidden="true" />
            <span class="flex-1">{{ t("realms.publicChats") }}</span>
          </button>
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-chip px-2.5 py-2 text-left text-[13px] text-base-content/90 transition-colors hover:bg-base-200"
            @click="copyInviteLink"
          >
            <IconCheck v-if="showInviteCopied" class="size-4 text-success" aria-hidden="true" />
            <IconUserPlus v-else class="size-4 text-faint" aria-hidden="true" />
            <span>{{ showInviteCopied ? t("realms.inviteLinkCopied") : t("realms.copyInviteLink") }}</span>
          </button>
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-chip px-2.5 py-2 text-left text-[13px] text-base-content/90 transition-colors hover:bg-base-200"
            @click="copyRealmLink"
          >
            <IconCheck v-if="showCopied" class="size-4 text-success" aria-hidden="true" />
            <IconLink v-else class="size-4 text-faint" aria-hidden="true" />
            <span>{{ showCopied ? t("realms.linkCopied") : t("realms.copyRealmLink") }}</span>
          </button>
        </div>
      </div>

      <!-- Boost status -->
      <div class="plate overflow-hidden">
        <div class="flex items-center gap-2 px-4 pb-2 pt-3.5">
          <IconRocket class="size-4 text-primary" aria-hidden="true" />
          <h3 class="text-[13px] font-bold text-base-content">
            {{ t("realms.boostStatus") }}
          </h3>
        </div>
        <div class="px-4 pb-4 pt-1">
          <div v-if="boostStatus" class="space-y-3">
            <div class="flex items-end justify-between">
              <div>
                <div class="text-2xl font-bold numeric text-base-content">
                  {{ t("realms.lv", { level: boostStatus.boostLevel }) }}
                </div>
                <div class="text-[11.5px] text-faint">
                  {{ t("realms.currentLevel") }}
                </div>
              </div>
              <div class="text-right">
                <div class="text-base font-bold numeric text-base-content">
                  {{ boostStatus.boostPoints.toLocaleString() }}
                </div>
                <div class="text-[11.5px] text-faint">
                  {{ t("realms.points") }}
                </div>
              </div>
            </div>
            <div class="space-y-1.5">
              <div class="flex justify-between text-[11.5px] text-faint">
                <span>{{ t("realms.progressToNextLevel") }}</span>
                <span class="numeric">{{ progressPercent }}%</span>
              </div>
              <div class="h-1.5 w-full overflow-hidden rounded-full bg-base-200">
                <div
                  class="h-full rounded-full bg-primary transition-all"
                  :style="{ width: `${progressPercent}%` }"
                />
              </div>
            </div>
          </div>
          <div v-else-if="isLoadingBoost" class="py-4">
            <LoadingSkeleton variant="rows" :rows="2" />
          </div>
          <p v-else class="py-2 text-xs text-faint">
            {{ t("realms.failedToLoadBoost") }}
          </p>
        </div>
      </div>

      <!-- Top boosters -->
      <div v-if="leaderboard.length > 0" class="plate overflow-hidden">
        <div class="flex items-center gap-2 px-4 pb-2 pt-3.5">
          <IconTrophy class="size-4 text-primary" aria-hidden="true" />
          <h3 class="text-[13px] font-bold text-base-content">
            {{ t("realms.topBoosters") }}
          </h3>
        </div>
        <div class="space-y-0.5 p-2 pt-0">
          <NuxtLink
            v-for="(entry, index) in leaderboard.slice(0, 5)"
            :key="entry.accountId"
            :to="entry.account?.name ? `/@${entry.account.name}` : '#'"
            class="flex items-center gap-2.5 rounded-chip px-2 py-2 transition-colors hover:bg-base-200"
          >
            <span class="mono-id w-4 text-center numeric">
              {{ index + 1 }}
            </span>
            <div class="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-base-300">
              <FileImage
                v-if="entry.account?.profile?.picture"
                :file="entry.account.profile.picture"
                :alt="entry.account.nick || entry.account.name"
                class="h-full w-full object-cover"
              />
              <div
                v-else
                class="grid h-full w-full place-items-center bg-primary/20 text-[10px] font-bold text-primary"
              >
                {{ getInitials(entry.account?.nick || entry.account?.name || "?") }}
              </div>
            </div>
            <div class="min-w-0 flex-1 truncate text-[12.5px] font-medium text-base-content">
              {{ entry.account?.nick || entry.account?.name }}
            </div>
            <div class="text-xs font-semibold numeric text-primary">
              {{ entry.totalPoints.toLocaleString() }}
            </div>
          </NuxtLink>
        </div>
      </div>

      <!-- My identity -->
      <div v-if="membership" class="plate overflow-hidden">
        <div class="px-4 pb-2 pt-3.5">
          <h3 class="text-[13px] font-bold text-base-content">
            {{ t("realms.myIdentity") }}
          </h3>
        </div>
        <div class="px-4 pb-4 pt-1">
          <div class="flex items-start gap-3">
            <div class="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-base-300">
              <FileImage
                v-if="auth.user.value?.profile?.picture"
                :file="auth.user.value.profile.picture"
                :alt="membership.nick || auth.user.value.name"
                class="h-full w-full object-cover"
              />
              <div
                v-else
                class="grid h-full w-full place-items-center bg-primary/20 text-xs font-bold text-primary"
              >
                {{ getInitials(membership.nick || auth.user.value?.name || "?") }}
              </div>
            </div>
            <div class="min-w-0 flex-1">
              <div class="truncate text-[13.5px] font-semibold text-base-content">
                {{ membership.nick || auth.user.value?.nick || auth.user.value?.name }}
              </div>
              <div class="mt-1 flex flex-wrap items-center gap-1">
                <span class="chip !py-0 text-[11px]" :class="getRoleChipClass(membership.role)">
                  {{ getRoleLabel(membership.role) }}
                </span>
                <span
                  v-if="membership.label"
                  class="chip !py-0 text-[11px]"
                  :style="getLabelStyle(membership.label.color)"
                >
                  {{ membership.label.name }}
                </span>
              </div>
              <div class="mono-id mt-2 numeric">
                {{ t("realms.lv", { level: membership.level }) }}
                ·
                {{ t("realms.xp", { xp: membership.experience.toLocaleString() }) }}
              </div>
              <div
                v-if="membership.levelingProgress != null"
                class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-base-200"
              >
                <div
                  class="h-full rounded-full bg-primary"
                  :style="{ width: `${Math.min(100, Math.max(0, Math.round(membership.levelingProgress * 100)))}%` }"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  RealmBoostStatus,
  RealmBoostLeaderboardEntry,
  RealmMember,
} from "~/types/realm";
import {
  fetchRealmBoostStatus,
  fetchRealmBoostLeaderboard,
} from "~/utils/api";
import {
  IconRocket,
  IconUsers,
  IconLink,
  IconTrophy,
  IconMessageSquare,
  IconCheck,
  IconNewspaper,
  IconUserPlus,
} from "#components";

const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    realmSlug: string;
    isMember: boolean;
    membership: RealmMember | null;
    memberCount?: number;
    activeTab?: "posts" | "chats" | "members";
    handleChatsLocally?: boolean;
  }>(),
  {
    memberCount: 0,
    activeTab: "posts",
    handleChatsLocally: false,
  },
);

const emit = defineEmits<{
  openChats: [];
}>();

const auth = useAuth();

const boostStatus = ref<RealmBoostStatus | null>(null);
const leaderboard = ref<RealmBoostLeaderboardEntry[]>([]);
const isLoadingBoost = ref(false);
const showCopied = ref(false);
const showInviteCopied = ref(false);

// Matches Solian's `_realmBoostThresholds = [0, 10, 25, 50]`
const BOOST_THRESHOLDS = [0, 10, 25, 50];

const progressPercent = computed(() => {
  if (!boostStatus.value) return 0;
  const level = boostStatus.value.boostLevel;
  const points = boostStatus.value.boostPoints;
  if (level >= BOOST_THRESHOLDS.length - 1) return 100;
  const currentThreshold = BOOST_THRESHOLDS[level] ?? 0;
  const nextThreshold = BOOST_THRESHOLDS[level + 1] ?? (level + 1) * 25;
  const span = nextThreshold - currentThreshold;
  if (span <= 0) return 100;
  return Math.min(100, Math.max(0, Math.round(((points - currentThreshold) / span) * 100)));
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

function getLabelStyle(color?: string | null) {
  if (!color) return undefined;
  return {
    backgroundColor: `${color}22`,
    color,
  };
}

function handleOpenChats() {
  if (props.handleChatsLocally) {
    emit("openChats");
  } else {
    void navigateTo(`/realms/${props.realmSlug}?tab=chats`);
  }
}

function copyRealmLink() {
  if (!import.meta.client) return;
  const link = `${window.location.origin}/realms/${props.realmSlug}`;
  navigator.clipboard.writeText(link);
  showCopied.value = true;
  setTimeout(() => (showCopied.value = false), 2000);
}

function copyInviteLink() {
  if (!import.meta.client) return;
  const link = `${window.location.origin}/realms/${props.realmSlug}/invite`;
  navigator.clipboard.writeText(link);
  showInviteCopied.value = true;
  setTimeout(() => (showInviteCopied.value = false), 2000);
}

async function loadBoostData() {
  isLoadingBoost.value = true;
  try {
    const [status, board] = await Promise.all([
      fetchRealmBoostStatus(props.realmSlug),
      fetchRealmBoostLeaderboard(props.realmSlug, 10).catch(() => []),
    ]);
    boostStatus.value = status;
    leaderboard.value = board;
  } catch {
    boostStatus.value = null;
  } finally {
    isLoadingBoost.value = false;
  }
}

onMounted(loadBoostData);
watch(() => props.realmSlug, loadBoostData);
</script>
