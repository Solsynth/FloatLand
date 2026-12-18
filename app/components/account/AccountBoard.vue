<template>
  <div class="space-y-3 w-full min-w-0">
    <template v-for="item in enabledItems" :key="itemKey(item)">
      <!-- Custom app widget: image/background handled inside layout (hero/grid/etc.), not as an outer banner -->
      <div
        v-if="isCustomApp(item)"
        class="plate w-full overflow-hidden"
      >
        <div
          class="relative w-full min-w-0"
          :class="customAppNeedsPadding(item) ? 'p-4 sm:p-5' : ''"
        >
          <AccountBoardCustomWidget
            :app-id="item.customAppId || ''"
            :widget-key="item.customAppWidgetKey || ''"
            :payload="item.payload || {}"
            :background="payloadString(item.payload, 'background')"
            :image="payloadString(item.payload, 'image')"
            :apps="boardApps"
          />
        </div>
      </div>

      <!-- Prebuilt: image (no padding) -->
      <div
        v-else-if="widgetKey(item) === 'image'"
        class="plate w-full overflow-hidden"
      >
        <BoardImageWidget :file-ids="payloadFileIds(item.payload)" />
      </div>

      <!-- Fortune already ships its own card chrome -->
      <FortuneTrendCard
        v-else-if="widgetKey(item) === 'fortune'"
        :username="uname"
      />

      <!-- Prebuilt widgets with card chrome -->
      <div v-else class="plate relative w-full overflow-hidden">
        <FileImage
          v-if="payloadString(item.payload, 'background')"
          :src="resolveImageSrc(payloadString(item.payload, 'background')!)"
          alt=""
          class="absolute inset-0 h-full w-full object-cover"
        />
        <div
          v-if="payloadString(item.payload, 'background')"
          class="absolute inset-0 bg-raised/85"
        />
        <div
          v-if="payloadImage(item.payload)"
          class="relative aspect-[16/5] w-full overflow-hidden"
        >
          <FileImage
            :src="resolveImageSrc(payloadImage(item.payload)!)"
            alt=""
            class="h-full w-full object-cover"
          />
        </div>
        <div class="relative p-4 sm:p-5">
          <!-- Badges -->
          <template v-if="widgetKey(item) === 'badges'">
            <div class="mb-3 flex items-center gap-2">
              <IconStars class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.badges') }}</h3>
              <span
                v-if="showCount(item) && (account.badges?.length || 0) > 0"
                class="chip chip-active !px-2 !py-0.5 !text-[11px]"
              >
                {{ account.badges?.length }}
              </span>
            </div>
            <div v-if="account.badges?.length" class="flex flex-wrap gap-2">
              <div
                v-for="badge in account.badges"
                :key="badge.id"
                class="tooltip"
                :data-tip="badgeTooltip(badge)"
              >
                <BadgeIcon
                  :badge="badge"
                  :manifest="badgeManifest"
                  size="md"
                />
              </div>
            </div>
            <p v-else class="text-xs text-faint">{{ t('account.board.noBadges') }}</p>
          </template>

          <!-- Bio -->
          <template v-else-if="widgetKey(item) === 'bio'">
            <div class="mb-2.5 flex items-center gap-2">
              <IconFileText class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.bio') }}</h3>
            </div>
            <div
              v-if="bioHtml"
              class="markdown markdown-compact"
              v-html="bioHtml"
              @click="onMarkdownClick"
            />
            <p v-else class="text-xs text-faint">{{ t('account.noBio') }}</p>
          </template>

          <!-- Links -->
          <template v-else-if="widgetKey(item) === 'links'">
            <div class="mb-3 flex items-center gap-2">
              <IconLink class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.links') }}</h3>
            </div>
            <div v-if="account.profile?.links?.length" class="space-y-1.5">
              <a
                v-for="link in account.profile.links"
                :key="link.name || link.url"
                :href="normalizeUrl(link.url)"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center gap-3 rounded-chip bg-base-100/75 px-3 py-2.5 transition-colors hover:bg-base-100"
              >
                <IconExternalLink
                  v-if="showIcons(item)"
                  class="size-3.5 shrink-0 text-primary"
                />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-xs font-semibold capitalize text-base-content">
                    {{ link.name || link.label || t('common.link') }}
                  </p>
                  <p class="truncate text-2xs text-faint">
                    {{ displayHost(link.url) }}
                  </p>
                </div>
                <IconArrowUpRight class="size-3.5 shrink-0 text-faint" />
              </a>
            </div>
            <p v-else class="text-xs text-faint">{{ t('account.board.noLinks') }}</p>
          </template>

          <!-- Notable days -->
          <template v-else-if="widgetKey(item) === 'notable_days'">
            <div class="mb-3 flex items-center gap-2">
              <IconCalendar class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.board.notableDays') }}</h3>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-if="payloadBool(item.payload, 'show_joined', true)"
                class="chip !bg-base-100/80 text-xs text-base-content"
              >
                <IconCalendarDays class="size-3.5 text-faint" />
                {{ t('account.board.joinedOn', { date: formatDateShort(account.createdAt) }) }}
              </span>
              <template
                v-if="
                  payloadBool(item.payload, 'show_birthday', true) &&
                  account.profile?.birthday
                "
              >
                <span
                  class="chip !bg-base-100/80 text-xs text-base-content"
                >
                  <IconCake class="size-3.5 text-faint" />
                  {{ formatDateShort(account.profile.birthday) }}
                </span>
                <span
                  class="chip !bg-base-100/80 text-xs text-base-content"
                >
                  <IconTimer class="size-3.5 text-faint" />
                  {{ t('account.board.ageChip', { count: getAge(account.profile.birthday) }) }}
                </span>
              </template>
              <span
                v-if="account.profile?.timeZone"
                class="chip !bg-base-100/80 text-xs text-base-content"
              >
                <IconClock class="size-3.5 text-faint" />
                {{ account.profile.timeZone }}
                <span
                  v-if="currentTimeInTz"
                  class="rounded-chip bg-primary/15 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-primary"
                >
                  {{ currentTimeInTz }}
                </span>
              </span>
            </div>
          </template>

          <!-- Social credits -->
          <template v-else-if="widgetKey(item) === 'social_credits'">
            <div class="mb-3 flex items-center gap-2">
              <IconUsers class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.board.socialCredits') }}</h3>
            </div>
            <div class="flex items-center gap-3.5">
              <div
                class="grid size-12 shrink-0 place-items-center rounded-control bg-primary/15 text-primary"
              >
                <IconStar class="size-6" />
              </div>
              <div>
                <p
                  class="numeric text-2xl font-bold leading-tight text-primary"
                >
                  {{ (account.profile?.socialCredits ?? 0).toFixed(2) }}
                </p>
                <p class="text-xs text-faint">
                  {{ getCreditsLevelLabel(account.profile?.socialCreditsLevel) }}
                </p>
              </div>
            </div>
            <progress
              v-if="payloadBool(item.payload, 'show_graph', false)"
              class="progress progress-primary mt-4 h-1.5 w-full"
              :value="Math.min(100, Math.max(0, account.profile?.socialCredits ?? 0))"
              max="100"
            />
          </template>

          <!-- Leveling -->
          <template v-else-if="widgetKey(item) === 'leveling'">
            <div class="mb-3 flex items-center gap-2">
              <IconTrendingUp class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.board.leveling') }}</h3>
            </div>
            <div class="flex items-center gap-3.5">
              <div
                class="grid size-12 shrink-0 place-items-center rounded-control bg-primary/15"
              >
                <span class="numeric text-lg font-bold text-primary">
                  {{ account.profile?.level ?? 0 }}
                </span>
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-xs font-semibold text-base-content">
                  {{ t('account.board.level', { n: account.profile?.level ?? 0 }) }}
                </p>
                <progress
                  class="progress progress-primary mt-1.5 h-1.5 w-full"
                  :value="(account.profile?.levelingProgress ?? 0) * 100"
                  max="100"
                />
                <p class="mono-id mt-1">
                  {{ t('account.board.xp', { amount: formatExp(account.profile?.experience ?? 0) }) }}
                </p>
              </div>
            </div>
          </template>

          <!-- Verification -->
          <template v-else-if="widgetKey(item) === 'verification'">
            <div class="mb-3 flex items-center gap-2">
              <IconShieldCheck class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.verified') }}</h3>
            </div>
            <div v-if="account.profile?.verification" class="space-y-1">
              <p class="text-sm font-semibold text-base-content">
                {{ account.profile.verification.title || t('account.verified') }}
              </p>
              <p
                v-if="account.profile.verification.description"
                class="text-xs leading-relaxed text-dim"
              >
                {{ account.profile.verification.description }}
              </p>
              <p
                v-if="account.profile.verification.verifiedBy"
                class="text-2xs text-faint"
              >
                {{ t('account.verifiedBy') }} {{ account.profile.verification.verifiedBy }}
              </p>
            </div>
            <p v-else class="text-xs text-faint">{{ t('account.board.notVerified') }}</p>
          </template>

          <!-- Contacts -->
          <template v-else-if="widgetKey(item) === 'contacts'">
            <div class="mb-3 flex items-center gap-2">
              <IconContact class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.contactMethods') }}</h3>
            </div>
            <div v-if="publicContacts.length" class="space-y-1.5">
              <a
                v-for="contact in publicContacts"
                :key="contact.id"
                :href="contactHref(contact)"
                class="flex items-center gap-3 rounded-chip bg-base-100/75 px-3 py-2.5 transition-colors hover:bg-base-100"
                @click="onContactClick($event, contact)"
              >
                <IconMail
                  v-if="contact.type === 0"
                  class="size-4 shrink-0 text-primary"
                />
                <IconSmartphone
                  v-else-if="contact.type === 1"
                  class="size-4 shrink-0 text-primary"
                />
                <IconHome v-else class="size-4 shrink-0 text-primary" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-xs font-semibold text-base-content">{{ contact.content }}</p>
                  <p class="text-2xs text-faint">
                    {{
                      contact.type === 0
                        ? t("account.email")
                        : contact.type === 1
                          ? t("account.phone")
                          : t("account.address")
                    }}
                  </p>
                </div>
                <IconChevronRight class="size-4 shrink-0 text-faint" />
              </a>
            </div>
            <p v-else class="text-xs text-faint">{{ t('account.board.noContacts') }}</p>
          </template>

          <!-- Connections -->
          <template v-else-if="widgetKey(item) === 'connections'">
            <div class="mb-3 flex items-center gap-2">
              <IconLink class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.board.connections') }}</h3>
            </div>
            <div v-if="connectionsLoading" class="py-2">
              <span class="loading loading-spinner loading-xs" />
            </div>
            <div v-else-if="connections.length" class="space-y-1.5">
              <component
                :is="conn.url ? 'a' : 'div'"
                v-for="(conn, i) in connections"
                :key="`${conn.provider}-${conn.providedIdentifier}-${i}`"
                :href="conn.url || undefined"
                :target="conn.url ? '_blank' : undefined"
                :rel="conn.url ? 'noopener noreferrer' : undefined"
                class="flex items-center gap-3 rounded-chip bg-base-100/75 px-3 py-2.5"
                :class="conn.url ? 'cursor-pointer transition-colors hover:bg-base-100' : ''"
              >
                <div
                  class="grid size-8 shrink-0 place-items-center rounded-chip bg-primary/12 text-primary"
                >
                  <IconLink class="size-3.5" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-xs font-semibold capitalize text-base-content">
                    {{ formatProvider(conn.provider) }}
                  </p>
                  <p class="truncate text-2xs text-faint">
                    {{ conn.url || conn.providedIdentifier }}
                  </p>
                </div>
                <IconArrowUpRight
                  v-if="conn.url"
                  class="size-3.5 shrink-0 text-faint"
                />
              </component>
            </div>
            <p v-else class="text-xs text-faint">{{ t('account.board.noConnections') }}</p>
          </template>

          <!-- Publishers -->
          <template v-else-if="widgetKey(item) === 'publishers'">
            <div class="mb-3 flex items-center gap-2">
              <IconBot class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.publishers') }}</h3>
            </div>
            <div v-if="publishers.length" class="space-y-1.5">
              <NuxtLink
                v-for="pub in publishers"
                :key="pub.id"
                :to="`/publishers/${pub.name}`"
                class="flex items-center gap-3 rounded-chip bg-base-100/75 px-3 py-2 transition-colors hover:bg-base-100"
              >
                <div class="avatar shrink-0">
                  <div class="size-9 rounded-full">
                    <FileImage
                      v-if="pub.picture"
                      :file="pub.picture"
                      :alt="pub.nick ?? undefined"
                    />
                    <div
                      v-else
                      class="flex size-full items-center justify-center bg-primary text-xs font-bold text-primary-content"
                    >
                      {{ pub.nick?.[0] || "?" }}
                    </div>
                  </div>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-xs font-semibold text-base-content">{{ pub.nick }}</p>
                  <p class="mono-id truncate">
                    @{{ pub.name }}
                  </p>
                </div>
                <IconArrowUpRight class="size-3.5 shrink-0 text-faint" />
              </NuxtLink>
            </div>
            <p v-else class="text-xs text-faint">{{ t('account.board.noPublishers') }}</p>
          </template>

          <!-- Activity presence -->
          <template v-else-if="widgetKey(item) === 'activity'">
            <div class="mb-3 flex items-center gap-2">
              <IconRadio class="size-4 text-primary" />
              <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">{{ t('account.tabActivity') }}</h3>
            </div>
            <ActivityPresence :account="account" show-last-seen />
          </template>

          <!-- Prebuilt text -->
          <template v-else-if="widgetKey(item) === 'text'">
            <div
              class="markdown markdown-compact"
              v-html="renderMarkdown(payloadString(item.payload, 'content') || '')"
            />
          </template>

          <!-- Unknown -->
          <template v-else>
            <div class="flex items-center gap-2 text-xs text-error">
              <IconHelpCircle class="size-4" />
              {{ t('account.board.unknownWidget', { key: widgetKey(item) }) }}
            </div>
          </template>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type {
  AccountBoardItem,
  AccountBoardPayload,
  PublicAccountConnection,
  SnAccount,
  SnAccountBadge,
  SnContactMethod,
} from "~/types/auth";
import type { Publisher } from "~/types/post";
import type { BoardAppDiscoveryResponse } from "~/types/developer";
import type { BadgeManifestEntry } from "~/utils/badges";
import { getBadgeName, getBadgeDescription } from "~/utils/badges";
import { getFileUrl } from "~/utils/files";
import { renderMarkdown } from "~/utils/markdown";
import { fetchPublicAccountConnections } from "~/utils/api";
import { discoverBoardWidgets } from "~/utils/developer";

const props = defineProps<{
  account: SnAccount;
  items: AccountBoardItem[];
  uname: string;
  publishers?: Publisher[];
  badgeManifest?: Record<string, BadgeManifestEntry> | null;
}>();

const { t, locale } = useI18n();

const publishers = computed(() => props.publishers ?? []);
const badgeManifest = computed(() => props.badgeManifest ?? null);

const enabledItems = computed(() =>
  [...props.items]
    .filter((i) => i.isEnabled !== false)
    .sort((a, b) => a.order - b.order),
);

const connections = ref<PublicAccountConnection[]>([]);
const connectionsLoading = ref(false);
const boardApps = ref<BoardAppDiscoveryResponse[]>([]);
const currentTimeInTz = ref("");

const publicContacts = computed(
  () =>
    props.account.contacts?.filter((c: SnContactMethod) => c.isPublic) ?? [],
);

const bioHtml = computed(() => {
  const bio = props.account.profile?.bio;
  if (!bio) return "";
  return renderMarkdown(bio);
});

function itemKey(item: AccountBoardItem) {
  return (
    item.id ||
    `${item.kind}-${item.widgetKey || item.customAppWidgetKey || "x"}-${item.order}`
  );
}

function isCustomApp(item: AccountBoardItem) {
  return item.kind === "custom_app" || item.kind === 1;
}

function widgetKey(item: AccountBoardItem) {
  return item.widgetKey || "";
}

function customAppNeedsPadding(item: AccountBoardItem) {
  // Legacy standalone text/attachment keep padded card chrome.
  // Configured custom apps match Flutter: no outer padding — each
  // renderer (hero/grid/list/inline/data) owns image/background spacing.
  return !item.customAppId;
}

function payloadString(
  payload: AccountBoardPayload | undefined,
  key: string,
): string | null {
  if (!payload) return null;
  const value = payload[key];
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "value" in value) {
    const v = (value as { value?: unknown }).value;
    if (typeof v === "string") return v;
  }
  return null;
}

function payloadBool(
  payload: AccountBoardPayload | undefined,
  key: string,
  fallback: boolean,
): boolean {
  if (!payload || !(key in payload)) return fallback;
  const value = payload[key];
  if (typeof value === "boolean") return value;
  if (value && typeof value === "object" && "value" in value) {
    return Boolean((value as { value?: unknown }).value);
  }
  return Boolean(value);
}

function payloadImage(payload: AccountBoardPayload | undefined) {
  return payloadString(payload, "image");
}

function payloadFileIds(payload: AccountBoardPayload | undefined): string[] {
  if (!payload) return [];
  const fileIds = payload.file_ids ?? payload.fileIds;
  if (Array.isArray(fileIds)) {
    return fileIds.filter((id): id is string => typeof id === "string");
  }
  const single = payload.file_id ?? payload.fileId;
  if (typeof single === "string") return [single];
  if (single && typeof single === "object" && "value" in single) {
    const v = (single as { value?: unknown }).value;
    if (typeof v === "string") return [v];
    if (Array.isArray(v)) return v.filter((id): id is string => typeof id === "string");
  }
  return [];
}

function showCount(item: AccountBoardItem) {
  return payloadBool(item.payload, "show_count", true);
}

function showIcons(item: AccountBoardItem) {
  return payloadBool(item.payload, "show_icons", true);
}

function isRemoteUri(value: string) {
  try {
    const uri = new URL(value);
    return uri.protocol === "http:" || uri.protocol === "https:";
  } catch {
    return false;
  }
}

function resolveImageSrc(source: string) {
  if (isRemoteUri(source)) return source;
  return getFileUrl(source) || source;
}

function normalizeUrl(url: string) {
  if (!url.startsWith("http") && !url.includes("://")) return `https://${url}`;
  return url;
}

function displayHost(url: string) {
  try {
    const u = new URL(normalizeUrl(url));
    return u.host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function formatDateShort(dateStr?: string | null) {
  if (!dateStr) return t("common.unknown");
  return new Date(dateStr).toLocaleDateString(locale.value, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getAge(birthday: string) {
  const birth = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  ) {
    age--;
  }
  return age;
}

function getCreditsLevelLabel(level?: number) {
  switch (level) {
    case -1:
      return t("account.board.creditsPoor");
    case 0:
      return t("account.board.creditsNormal");
    case 1:
      return t("account.board.creditsGood");
    case 2:
      return t("account.board.creditsExcellent");
    default:
      return t("account.board.creditsUnknown");
  }
}

function formatExp(exp: number) {
  if (exp >= 1_000_000) return `${(exp / 1_000_000).toFixed(1)}M`;
  if (exp >= 1_000) return `${(exp / 1_000).toFixed(1)}K`;
  return String(exp);
}

function contactHref(contact: SnContactMethod) {
  if (contact.type === 0) return `mailto:${contact.content}`;
  if (contact.type === 1) return `tel:${contact.content}`;
  return "#";
}

function onContactClick(e: MouseEvent, contact: SnContactMethod) {
  if (contact.type >= 2) {
    e.preventDefault();
    navigator.clipboard.writeText(contact.content);
  }
}

function formatProvider(provider: string) {
  return provider.replace(/[_-]/g, " ");
}

function badgeTooltip(badge: SnAccountBadge) {
  const manifest = badgeManifest.value ?? undefined;
  const name = getBadgeName(badge, manifest);
  const desc = getBadgeDescription(badge, manifest);
  return desc ? `${name}\n${desc}` : name;
}

function onMarkdownClick(e: MouseEvent) {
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

function updateTimezone() {
  const tz = props.account.profile?.timeZone;
  if (!tz) {
    currentTimeInTz.value = "";
    return;
  }
  try {
    currentTimeInTz.value = new Intl.DateTimeFormat(locale.value, {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    currentTimeInTz.value = "";
  }
}

const needsConnections = computed(() =>
  enabledItems.value.some((i) => !isCustomApp(i) && widgetKey(i) === "connections"),
);
const needsBoardApps = computed(() =>
  enabledItems.value.some((i) => isCustomApp(i) && i.customAppId),
);

async function loadConnections() {
  if (!needsConnections.value) return;
  connectionsLoading.value = true;
  try {
    connections.value = await fetchPublicAccountConnections(props.uname);
  } catch {
    connections.value = [];
  } finally {
    connectionsLoading.value = false;
  }
}

async function loadBoardApps() {
  if (!needsBoardApps.value) return;
  try {
    boardApps.value = await discoverBoardWidgets();
  } catch {
    boardApps.value = [];
  }
}

watch(
  () => props.uname,
  () => {
    loadConnections();
  },
);

onMounted(() => {
  updateTimezone();
  const interval = setInterval(updateTimezone, 60_000);
  onUnmounted(() => clearInterval(interval));
  loadConnections();
  loadBoardApps();
});

watch(needsBoardApps, (v) => {
  if (v && boardApps.value.length === 0) loadBoardApps();
});
</script>
