<template>
  <div class="flex min-h-dvh flex-col bg-base-100">
    <!-- Minimal top bar (brand + theme/locale + signed-in pill) -->
    <header class="mx-auto flex h-14 w-full max-w-2xl items-center justify-between px-4 sm:px-6">
      <NuxtLink
        to="/"
        class="flex items-center gap-2.5"
        aria-label="Solar Network"
      >
        <span class="brand-mark brand-mark-live h-[20px] w-[20px] shrink-0" aria-hidden="true" />
        <span class="text-[12px] font-bold tracking-[0.14em] text-base-content">
          SOLAR NETWORK
        </span>
      </NuxtLink>

      <div class="flex items-center gap-1.5">
        <button
          type="button"
          class="btn btn-quiet btn-xs px-1.5"
          :title="isDark ? t('nav.switchToLight') : t('nav.switchToDark')"
          :aria-label="isDark ? t('nav.switchToLight') : t('nav.switchToDark')"
          @click="toggleTheme()"
        >
          <IconSun v-if="isDark" class="size-4" aria-hidden="true" />
          <IconMoon v-else class="size-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          class="btn btn-quiet btn-xs px-1.5 text-[11px] font-semibold"
          :title="t('nav.switchLanguage')"
          :aria-label="t('nav.switchLanguage')"
          @click="switchLocale"
        >
          {{ locale === "en" ? "中文" : "EN" }}
        </button>

        <div
          v-if="auth.isAuthenticated.value && auth.user.value"
          class="ml-1 flex items-center gap-1.5 rounded-chip bg-base-200/80 py-1 pl-1 pr-2.5"
        >
          <UserAvatar
            :picture-id="auth.user.value.profile?.picture?.id"
            :name="auth.displayName.value"
            size="xs"
          />
          <span class="max-w-[7rem] truncate text-[11.5px] font-semibold text-base-content">
            {{ auth.displayName.value }}
          </span>
        </div>
      </div>
    </header>

    <!-- Centered invite card -->
    <main class="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
      <div class="w-full max-w-[28rem]">
        <!-- Loading state -->
        <div v-if="isLoading" class="plate overflow-hidden p-6">
          <LoadingSkeleton variant="rows" :rows="4" />
        </div>

        <!-- Not found state -->
        <div
          v-else-if="notFound"
          class="plate flex flex-col items-center gap-3 px-6 py-14 text-center"
        >
          <div class="grid size-12 place-items-center rounded-chip bg-base-200/70">
            <IconMessageSquare v-if="mode === 'chat'" class="size-5 text-faint" aria-hidden="true" />
            <IconUsers v-else class="size-5 text-faint" aria-hidden="true" />
          </div>
          <h1 class="title text-lg text-base-content">
            {{ mode === "chat" ? t("realms.chatNotFound") : t("realms.notFound") }}
          </h1>
          <p class="voice max-w-xs text-[13px]">
            {{ mode === "chat" ? t("realms.chatNotFoundDesc") : t("realms.notFoundDesc") }}
          </p>
          <NuxtLink to="/realms" class="btn btn-primary btn-xs mt-1">
            {{ t("realms.discoverTab") }}
          </NuxtLink>
        </div>

        <!-- Fatal load error -->
        <div
          v-else-if="loadError || !realm"
          class="plate flex flex-col items-center gap-3 px-6 py-14 text-center"
        >
          <IconAlertCircle class="size-5 text-error" aria-hidden="true" />
          <p class="text-[13.5px] text-dim">
            {{ loadError || t("realms.failedToLoadInvite") }}
          </p>
          <NuxtLink to="/realms" class="btn btn-quiet btn-xs">
            {{ t("realms.discoverTab") }}
          </NuxtLink>
        </div>

        <!-- Invite Card -->
        <div v-else class="plate overflow-hidden shadow-sm">
          <!-- Banner -->
          <div class="relative h-28 w-full overflow-hidden bg-base-200 sm:h-32">
            <FileImage
              v-if="bannerFile"
              :file="bannerFile"
              :alt="primaryTitle"
              class="h-full w-full object-cover"
            />
            <div
              v-else
              class="h-full w-full bg-gradient-to-br from-primary/25 via-base-200 to-base-300"
            />
            <div
              class="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/35 to-transparent"
            />
          </div>

          <div class="px-5 pb-6 pt-0 sm:px-7">
            <!-- Emblem / Chat icon -->
            <div class="flex items-end justify-between gap-3">
              <div class="relative -mt-9 shrink-0">
                <div
                  class="h-[4.25rem] w-[4.25rem] overflow-hidden rounded-card bg-base-300 ring-4 ring-raised"
                >
                  <FileImage
                    v-if="primaryAvatar"
                    :file="primaryAvatar"
                    :alt="primaryTitle"
                    class="h-full w-full object-cover"
                  />
                  <div
                    v-else
                    class="grid h-full w-full place-items-center bg-primary/20 text-primary"
                  >
                    <IconHash v-if="mode === 'chat'" class="size-7" aria-hidden="true" />
                    <span v-else class="text-xl font-bold">{{ getInitials(primaryTitle) }}</span>
                  </div>
                </div>

                <!-- Secondary realm badge when inviting to a chat -->
                <div
                  v-if="mode === 'chat'"
                  class="absolute -bottom-1.5 -right-1.5 h-7 w-7 overflow-hidden rounded-md bg-base-300 ring-2 ring-raised"
                  :title="realm.name"
                >
                  <FileImage
                    v-if="realm.picture"
                    :file="realm.picture"
                    :alt="realm.name"
                    class="h-full w-full object-cover"
                  />
                  <div
                    v-else
                    class="grid h-full w-full place-items-center bg-primary/20 text-[10px] font-bold text-primary"
                  >
                    {{ getInitials(realm.name) }}
                  </div>
                </div>
              </div>

              <!-- Invite eyebrow pill -->
              <span class="mb-1 text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
                {{ t("realms.youreInvited") }}
              </span>
            </div>

            <!-- Title + context -->
            <div class="mt-4">
              <div class="flex flex-wrap items-center gap-2">
                <h1 class="title text-xl text-base-content sm:text-2xl">
                  {{ primaryTitle }}
                </h1>
                <span
                  v-if="realm.verification"
                  class="chip chip-active !px-2 !py-0.5 gap-1 text-[10.5px]"
                >
                  <IconShieldCheck class="size-3" aria-hidden="true" />
                  {{ realm.verification.title || t("realms.verified") }}
                </span>
              </div>

              <!-- Sub-handle / Realm context -->
              <p v-if="mode === 'chat'" class="mt-1 flex flex-wrap items-center gap-1.5 text-[12.5px] text-dim">
                <span>{{ t("realms.inviteInRealm", { realm: realm.name }) }}</span>
                <span class="mono-id">· @{{ realm.slug }}</span>
                <span v-if="room?.slug" class="mono-id">· #{{ room.slug }}</span>
              </p>
              <p v-else class="mono-id mt-0.5">
                @{{ realm.slug }}
              </p>

              <!-- Description -->
              <p
                v-if="overviewDescription"
                class="voice mt-3 line-clamp-3 whitespace-pre-line text-[13.5px]"
              >
                {{ overviewDescription }}
              </p>
            </div>

            <!-- Social proof strip: member avatars + stats + chips -->
            <div class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <div v-if="memberCount > 0" class="flex items-center gap-2">
                <div
                  v-if="sampleMembers.length > 0"
                  class="flex -space-x-2"
                  aria-hidden="true"
                >
                  <div
                    v-for="m in sampleMembers.slice(0, 4)"
                    :key="m.id || m.accountId"
                    class="h-6 w-6 overflow-hidden rounded-full bg-base-300 ring-2 ring-raised"
                  >
                    <FileImage
                      v-if="m.account?.profile?.picture"
                      :file="m.account.profile.picture"
                      :alt="m.nick || m.account?.nick || m.account?.name || ''"
                      class="h-full w-full object-cover"
                    />
                    <div
                      v-else
                      class="grid h-full w-full place-items-center bg-primary/20 text-[9px] font-bold text-primary"
                    >
                      {{ getInitials(m.nick || m.account?.nick || m.account?.name || "?") }}
                    </div>
                  </div>
                </div>
                <span class="text-[12.5px] font-semibold numeric text-base-content">
                  {{ t("realms.membersCount", { count: memberCount.toLocaleString() }) }}
                </span>
              </div>

              <span
                v-if="mode === 'chat' && messageCount > 0"
                class="mono-id numeric"
              >
                · {{ t("realms.inviteMessagesCount", { count: messageCount.toLocaleString() }) }}
              </span>
            </div>

            <!-- Metadata tags -->
            <div class="mt-3 flex flex-wrap gap-1.5">
              <span class="chip !bg-base-200/80 text-[11px]">
                <IconUsers v-if="realm.isCommunity" class="size-3" aria-hidden="true" />
                <IconBuilding2 v-else class="size-3" aria-hidden="true" />
                {{ realm.isCommunity ? t("realms.community") : t("realms.organization") }}
              </span>
              <span
                class="chip text-[11px]"
                :class="
                  realm.isPublic
                    ? '!bg-success/12 text-success'
                    : '!bg-warning/15 text-warning'
                "
              >
                <IconGlobe v-if="realm.isPublic" class="size-3" aria-hidden="true" />
                <IconLock v-else class="size-3" aria-hidden="true" />
                {{ realm.isPublic ? t("realms.realmPublic") : t("realms.realmPrivate") }}
              </span>
              <span
                v-if="realm.boostLevel > 0"
                class="chip chip-active text-[11px]"
              >
                <IconRocket class="size-3" aria-hidden="true" />
                {{ t("realms.lv", { level: realm.boostLevel }) }}
              </span>
            </div>

            <!-- Recent chat activity teaser (chat invite only) -->
            <div
              v-if="mode === 'chat' && recentMessages.length > 0"
              class="mt-4 space-y-2 rounded-card bg-base-200/65 px-3.5 py-3"
            >
              <div class="flex items-center gap-1.5 text-[11px] font-semibold text-faint">
                <IconMessageSquare class="size-3" aria-hidden="true" />
                <span>{{ t("realms.inviteRecentActivity") }}</span>
              </div>
              <div class="space-y-1.5">
                <div
                  v-for="msg in recentMessages.slice(0, 2)"
                  :key="msg.id"
                  class="flex items-baseline gap-2 text-[12.5px]"
                >
                  <span class="shrink-0 font-semibold text-base-content">
                    {{ messageSenderName(msg) }}:
                  </span>
                  <span class="min-w-0 truncate text-dim">
                    {{ msg.isEncrypted ? t("realms.encryptedMessage") : msg.content }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Join error -->
            <div
              v-if="joinError"
              class="mt-4 flex items-start gap-2 rounded-card bg-error/10 px-3.5 py-2.5 text-[12.5px] text-error"
            >
              <IconAlertCircle class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{{ joinError }}</span>
            </div>

            <!-- Action area -->
            <div class="mt-6 space-y-2.5">
              <!-- Authenticated state -->
              <template v-if="auth.isAuthenticated.value">
                <!-- Just joined or already joined: next-steps guide -->
                <template v-if="justJoined || alreadyJoined">
                  <div class="space-y-3 rounded-card bg-tint/80 p-4">
                    <div class="flex items-start gap-2.5">
                      <span
                        class="mt-0.5 grid size-7 shrink-0 place-items-center rounded-chip bg-success/15 text-success"
                        aria-hidden="true"
                      >
                        <IconCheck class="size-4" />
                      </span>
                      <div class="min-w-0 flex-1">
                        <p class="text-[13.5px] font-semibold text-base-content">
                          {{
                            justJoined
                              ? t("realms.joinedGuideTitle", { name: primaryTitle })
                              : t("realms.inviteAlreadyJoined")
                          }}
                        </p>
                        <p class="mt-0.5 text-[12px] leading-relaxed text-dim">
                          {{
                            mode === "chat"
                              ? t("realms.joinedChatGuideDesc")
                              : t("realms.joinedGuideDesc")
                          }}
                        </p>
                      </div>
                    </div>

                    <div class="space-y-2">
                      <a
                        v-if="appDeepLink"
                        :href="appDeepLink"
                        class="btn btn-primary w-full justify-center gap-2"
                      >
                        <IconSmartphone class="size-4" aria-hidden="true" />
                        <span>{{ t("realms.openApp") }}</span>
                      </a>
                      <a
                        :href="WEB_APP_URL"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn w-full justify-center gap-2"
                        :class="appDeepLink ? 'btn-quiet bg-base-200/80 text-base-content hover:bg-base-200' : 'btn-primary'"
                      >
                        <IconGlobe class="size-4" aria-hidden="true" />
                        <span>{{ t("realms.openWebApp") }}</span>
                        <IconExternalLink class="size-3.5 opacity-80" aria-hidden="true" />
                      </a>
                      <a
                        :href="DOWNLOAD_APP_URL"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-quiet w-full justify-center gap-2 bg-base-200/80 text-base-content hover:bg-base-200"
                      >
                        <IconSmartphone class="size-4" aria-hidden="true" />
                        <span>{{ t("realms.downloadSolian") }}</span>
                      </a>
                    </div>
                  </div>

                  <NuxtLink
                    :to="destinationPath"
                    class="btn btn-quiet btn-sm w-full justify-center gap-1.5 text-dim hover:text-base-content"
                  >
                    <span>{{ openLabel }}</span>
                    <IconArrowRight class="size-3.5" aria-hidden="true" />
                  </NuxtLink>
                </template>

                <!-- One-click join -->
                <template v-else>
                  <button
                    type="button"
                    class="btn btn-primary w-full"
                    :disabled="isJoining || isCheckingMembership"
                    @click="emit('join')"
                  >
                    <IconLoader
                      v-if="isJoining || isCheckingMembership"
                      class="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    <IconUserPlus v-else class="size-4" aria-hidden="true" />
                    <span>{{ isJoining ? t("realms.inviteJoining") : joinButtonLabel }}</span>
                  </button>

                  <p class="text-center text-[11.5px] text-faint">
                    {{
                      t("realms.inviteJoiningAs", {
                        name: auth.displayName.value,
                        handle: `@${auth.user.value?.name || ""}`,
                      })
                    }}
                  </p>
                </template>
              </template>

              <!-- Guest / Unauthorized state: ultra-simple 1-step Sign in or Create account -->
              <template v-else>
                <a
                  :href="signInHref"
                  class="btn btn-primary w-full"
                >
                  <IconLogIn class="size-4" aria-hidden="true" />
                  <span>{{ t("realms.inviteSignInToJoin") }}</span>
                </a>

                <a
                  :href="signUpHref"
                  class="btn btn-quiet w-full bg-base-200/80 text-base-content hover:bg-base-200"
                >
                  <IconUserPlus class="size-4" aria-hidden="true" />
                  <span>{{ t("realms.inviteCreateAccount") }}</span>
                </a>

                <p class="text-center text-[11.5px] text-faint">
                  {{ t("realms.inviteAuthReturnHint") }}
                </p>
              </template>

              <a
                v-if="appDeepLink && !justJoined && !alreadyJoined"
                :href="appDeepLink"
                class="btn btn-quiet w-full justify-center gap-2"
              >
                <IconSmartphone class="size-4" aria-hidden="true" />
                <span>{{ t("realms.openApp") }}</span>
              </a>

              <!-- Subtle preview link (hidden once already joined) -->
              <div v-if="!justJoined && !alreadyJoined" class="pt-1 text-center">
                <NuxtLink
                  :to="destinationPath"
                  class="inline-flex items-center gap-1 text-[12px] text-faint transition-colors hover:text-base-content"
                >
                  <IconEye class="size-3.5" aria-hidden="true" />
                  <span>
                    {{
                      mode === "chat"
                        ? t("realms.invitePreviewChat")
                        : t("realms.invitePreviewRealm")
                    }}
                  </span>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { Realm, RealmMember } from "~/types/realm";
import type { ChatRoom, ChatMessage } from "~/types/chat";
import { signInUrl, signUpUrl } from "~/utils/api";
import {
  IconSun,
  IconMoon,
  IconUsers,
  IconMessageSquare,
  IconAlertCircle,
  IconHash,
  IconShieldCheck,
  IconBuilding2,
  IconGlobe,
  IconLock,
  IconRocket,
  IconCheck,
  IconArrowRight,
  IconLoader,
  IconUserPlus,
  IconLogIn,
  IconEye,
  IconExternalLink,
  IconSmartphone,
} from "#components";

const WEB_APP_URL = "https://web.solian.app";
const DOWNLOAD_APP_URL = "https://solsynth.dev/products/solar-network";

const props = withDefaults(
  defineProps<{
    mode: "realm" | "chat";
    realm: Realm | null;
    room?: ChatRoom | null;
    memberCount?: number;
    sampleMembers?: RealmMember[];
    recentMessages?: ChatMessage[];
    messageCount?: number;
    isLoading?: boolean;
    notFound?: boolean;
    loadError?: string | null;
    joinError?: string | null;
    isCheckingMembership?: boolean;
    isJoining?: boolean;
    isRealmMember?: boolean;
    isChatMember?: boolean;
    justJoined?: boolean;
    destinationPath: string;
    invitePath: string;
  }>(),
  {
    room: null,
    memberCount: 0,
    sampleMembers: () => [],
    recentMessages: () => [],
    messageCount: 0,
    isLoading: false,
    notFound: false,
    loadError: null,
    joinError: null,
    isCheckingMembership: false,
    isJoining: false,
    isRealmMember: false,
    isChatMember: false,
    justJoined: false,
  },
);

const emit = defineEmits<{
  join: [];
}>();

const { t, locale, setLocale } = useI18n();
const auth = useAuth();
const { isDark, toggle: toggleTheme } = useTheme();

async function switchLocale() {
  await setLocale(locale.value === "en" ? "zh" : "en");
}

const primaryTitle = computed(() => {
  if (props.mode === "chat") {
    return props.room?.name || props.room?.slug || t("realms.publicChat");
  }
  return props.realm?.name || "Unknown Realm";
});

const primaryAvatar = computed(() => {
  if (props.mode === "chat") {
    return props.room?.picture ?? null;
  }
  return props.realm?.picture ?? null;
});

const bannerFile = computed(() => {
  if (props.mode === "chat") {
    return props.room?.background ?? props.realm?.background ?? null;
  }
  return props.realm?.background ?? null;
});

const overviewDescription = computed(() => {
  if (props.mode === "chat") {
    return props.room?.description || props.realm?.description || "";
  }
  return props.realm?.description || "";
});

const alreadyJoined = computed(() => {
  if (props.mode === "chat") {
    return props.isRealmMember && props.isChatMember;
  }
  return props.isRealmMember;
});

const joinButtonLabel = computed(() => {
  if (props.mode === "chat") {
    const roomLabel = props.room?.name || props.room?.slug || t("realms.publicChat");
    if (props.isRealmMember) {
      return t("realms.inviteJoinChatOnly", { chat: roomLabel });
    }
    return t("realms.inviteJoinChatAndRealm", {
      chat: roomLabel,
      realm: props.realm?.name || "",
    });
  }
  return t("realms.inviteJoinRealmBtn", { realm: props.realm?.name || "" });
});

const openLabel = computed(() =>
  props.mode === "chat" ? t("realms.openChat") : t("realms.openRealm"),
);

// Wakes the Solian client and opens this chat room (`/chat/:id`) or realm
// detail (`/realms/:slug`) in the app.
const appDeepLink = computed(() => {
  if (props.mode === "chat") {
    return props.room?.id
      ? `solian://chat/${encodeURIComponent(props.room.id)}`
      : null;
  }
  return props.realm?.slug
    ? `solian://realms/${encodeURIComponent(props.realm.slug)}`
    : null;
});

// After sign-in / sign-up on Stargate, return right back here with ?autoJoin=1
// so the user is joined automatically in one seamless flow.
const autoJoinReturnPath = computed(() => {
  const sep = props.invitePath.includes("?") ? "&" : "?";
  return `${props.invitePath}${sep}autoJoin=1`;
});

const signInHref = computed(() => signInUrl(autoJoinReturnPath.value));
const signUpHref = computed(() => signUpUrl(autoJoinReturnPath.value));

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

function messageSenderName(msg: ChatMessage): string {
  const sender = msg.sender;
  const account = sender?.account;
  return (
    sender?.realmNick ||
    sender?.nick ||
    account?.nick ||
    account?.name ||
    "Member"
  );
}
</script>
