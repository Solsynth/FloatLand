<template>
  <div class="flex min-h-dvh flex-col bg-base-100">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-chip focus:bg-base-300 focus:px-3 focus:py-2 focus:text-xs"
    >
      {{ t("nav.skipToContent") }}
    </a>

    <!--
      The header is the whole persistent chrome: the mark names the product,
      the tab strip names the shelf you are on, and the right rail holds the two
      things a reader actually needs at any scroll position — search and the
      account. Everything else lives on the page it belongs to.

      The bar is claimed only once the page moves: at rest it is transparent
      and the content reads straight through it, and from the first scroll it
      fades a tonal plate in behind the controls. That single change is how the
      reader knows the page has left its top — no progress bar, no jump.
    -->
    <header class="app-bar" :class="{ 'is-claimed': scrolled }">
      <div
        class="mx-auto flex h-14 w-full max-w-5xl items-center gap-5 px-page sm:px-page-wide"
      >
        <NuxtLink
          :to="brandContext.to"
          class="group flex shrink-0 items-center gap-2.5"
          :aria-label="`Solar Network · ${brandContext.label}`"
        >
          <span class="brand-mark brand-mark-live h-[21px] w-[21px] shrink-0" aria-hidden="true" />
          <span class="text-[12.5px] font-bold tracking-[0.14em] text-base-content">
            {{ brandContext.label }}
          </span>
        </NuxtLink>

        <nav
          v-if="showNav"
          ref="navRoot"
          class="scrollbar-none -mx-1 flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-1"
          :aria-label="t('nav.primary')"
        >
          <template v-for="group in groups" :key="group.key">
            <!-- Single-entry group (e.g. Marketplace): renders directly as one tab -->
            <NuxtLink
              v-if="group.items.length === 1"
              :to="group.items[0]!.href"
              class="nav-tab"
              :class="isActive(group.items[0]!.match) ? 'nav-tab-active' : ''"
              :aria-current="isActive(group.items[0]!.match) ? 'page' : undefined"
            >
              <component :is="group.items[0]!.icon" class="size-3.5 shrink-0" aria-hidden="true" />
              {{ t(group.items[0]!.labelKey) }}
            </NuxtLink>

            <!-- Collapsible multi-entry group (e.g. Social): shows one active entry at rest,
                 glides sibling entries open inline on hover or tap -->
            <div
              v-else
              class="nav-group"
              :class="{ 'is-open': expandedGroup === group.key }"
              role="group"
              :aria-label="t(group.labelKey)"
              @mouseenter="openNavGroup(group.key)"
              @mouseleave="scheduleCloseNavGroup(group.key)"
            >
              <NuxtLink
                :to="leadItemInGroup(group).href"
                class="nav-tab"
                :class="isActive(leadItemInGroup(group).match) ? 'nav-tab-active' : ''"
                :aria-current="isActive(leadItemInGroup(group).match) ? 'page' : undefined"
                :aria-expanded="expandedGroup === group.key"
                @click="onLeadGroupClick($event, group.key)"
              >
                <component
                  :is="leadItemInGroup(group).icon"
                  class="size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{{ t(leadItemInGroup(group).labelKey) }}</span>
                <IconChevronRight
                  class="nav-group-chevron size-3 shrink-0"
                  aria-hidden="true"
                />
              </NuxtLink>

              <div
                class="nav-group-drawer"
                :aria-hidden="expandedGroup !== group.key"
              >
                <div class="nav-group-drawer-inner">
                  <NuxtLink
                    v-for="item in siblingItemsInGroup(group)"
                    :key="item.href"
                    :to="item.href"
                    class="nav-tab"
                    :class="isActive(item.match) ? 'nav-tab-active' : ''"
                    :tabindex="expandedGroup === group.key ? 0 : -1"
                    @click="expandedGroup = null"
                  >
                    <component :is="item.icon" class="size-3.5 shrink-0" aria-hidden="true" />
                    {{ t(item.labelKey) }}
                  </NuxtLink>
                </div>
              </div>
            </div>
          </template>
        </nav>
        <div v-else class="flex-1" />

        <div class="flex shrink-0 items-center gap-1.5">
          <NuxtLink
            to="/search"
            class="btn btn-quiet btn-xs px-1.5"
            :title="t('common.search')"
            :aria-label="t('common.search')"
            :class="route.path.startsWith('/search') ? 'bg-base-300 text-base-content' : ''"
          >
            <IconSearch class="size-4" aria-hidden="true" />
          </NuxtLink>

          <button
            type="button"
            class="btn btn-quiet btn-xs px-1.5"
            :title="isDark ? t('nav.switchToLight') : t('nav.switchToDark')"
            :aria-label="isDark ? t('nav.switchToLight') : t('nav.switchToDark')"
            @click="toggle()"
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

          <div v-if="isAuthenticated && user" ref="menuRoot" class="relative">
            <button
              type="button"
              class="flex items-center rounded-control p-0.5 transition-colors hover:bg-base-200"
              :title="displayName"
              :aria-label="displayName"
              aria-haspopup="menu"
              :aria-expanded="menuOpen"
              @click="menuOpen = !menuOpen"
            >
              <UserAvatar
                :picture-id="user.profile?.picture?.id"
                :name="displayName"
                size="sm"
                class="pointer-events-none"
              />
            </button>

            <ul
              v-if="menuOpen"
              class="menu-plate absolute right-0 top-full z-50 mt-2 w-48 p-1.5 text-xs"
              role="menu"
            >
              <li class="px-2.5 pb-2 pt-1.5">
                <p class="truncate font-semibold text-base-content">{{ displayName }}</p>
                <p class="truncate text-2xs text-faint">@{{ user.name }}</p>
              </li>
              <li v-for="entry in accountMenu" :key="entry.to">
                <NuxtLink
                  :to="entry.to"
                  class="post-menu-row"
                  role="menuitem"
                  @click="menuOpen = false"
                >
                  <component :is="entry.icon" class="size-3.5 shrink-0" aria-hidden="true" />
                  {{ t(entry.labelKey) }}
                </NuxtLink>
              </li>
              <li class="mt-1">
                <button
                  type="button"
                  class="post-menu-row hover:!bg-error/10 hover:!text-error"
                  role="menuitem"
                  @click="handleLogout"
                >
                  <IconLogOut class="size-3.5 shrink-0" aria-hidden="true" />
                  {{ t("nav.logout") }}
                </button>
              </li>
            </ul>
          </div>

          <a v-else :href="signInHref" class="btn btn-primary btn-xs">
            {{ t("nav.signIn") }}
          </a>
        </div>
      </div>
    </header>

    <main id="main" class="mx-auto w-full max-w-5xl flex-1 px-page py-4 sm:px-page-wide sm:py-6">
      <slot />
    </main>

    <footer class="mx-auto w-full max-w-5xl px-page pb-8 pt-2 sm:px-page-wide">
      <div
        class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line-soft/70 pt-4 text-2xs text-faint"
      >
        <span>{{ t("sidebar.copyright", { year: currentYear }) }}</span>
        <nav class="flex flex-wrap items-center gap-x-4 gap-y-1" :aria-label="t('nav.footer')">
          <a
            v-for="link in legalLinks"
            :key="link.href"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="transition-colors hover:text-dim"
          >
            {{ t(link.labelKey) }}
          </a>
        </nav>
      </div>
    </footer>

    <LazyComposeDialog
      v-if="composeOpen"
      :open="composeOpen"
      @close="composeOpen = false"
      @submit="composeOpen = false"
    />
    <LazyLightboxViewer v-if="lightboxState.isOpen" />
  </div>
</template>

<script setup lang="ts">
import {
  IconChevronRight,
  IconSearch,
  IconSun,
  IconMoon,
  IconLogOut,
  IconUser,
} from "#components";
import { useWindowScroll } from "@vueuse/core";
import type { Component } from "vue";
import type { PrimaryNavGroup } from "~/composables/useMainNav";
import { signInUrl } from "~/utils/api";

const { t, locale, setLocale } = useI18n();
const route = useRoute();

async function switchLocale() {
  await setLocale(locale.value === "en" ? "zh" : "en");
}

const auth = useAuth();
const { isAuthenticated, user } = auth;
const { groups } = useMainNav();
const { isDark, toggle } = useTheme();

// Signing in happens on the console that owns the session; this app only sends
// the browser there and takes it back.
const signInHref = signInUrl("/");

const menuOpen = ref(false);
const menuRoot = ref<HTMLElement | null>(null);
const navRoot = ref<HTMLElement | null>(null);
const expandedGroup = ref<string | null>(null);
const composeOpen = ref(false);
let closeNavTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Whether the page has left its top.
 *
 * The bar paints no surface at rest — the first screen of content reads
 * straight through it — and claims one as soon as the page scrolls, so the
 * transition itself is the reader's cue that there is content behind them.
 * `useWindowScroll` is passive, so this costs one boolean flip on a scroll
 * wheel rather than a listener per frame.
 */
const { y: scrollY } = useWindowScroll();
const scrolled = computed(() => scrollY.value > 4);

const { state: lightboxState } = useLightbox();

const displayName = computed(() => user.value?.nick || user.value?.name || "");

const currentYear = new Date().getFullYear();

/** The nav names reading surfaces only, so it is shown whenever a reader is
 * signed in — the explorer reads public content either way, and hiding the
 * shelf from a guest would leave the header with a lone mark. */
const showNav = computed(() => !route.path.startsWith("/auth/"));

interface AccountEntry {
  to: string;
  labelKey: string;
  icon: Component;
}

const accountMenu = computed<AccountEntry[]>(() => [
  { to: `/accounts/${user.value?.name ?? ""}`, labelKey: "nav.account", icon: IconUser },
]);

const legalLinks = [
  { href: "https://solsynth.dev/products-solar-network", labelKey: "sidebar.about" },
  { href: "https://solsynth.dev/legal/privacy-policy", labelKey: "sidebar.privacy" },
  { href: "https://solsynth.dev/legal/user-agreements", labelKey: "sidebar.terms" },
  { href: "https://kb.solsynth.dev/solar-network/", labelKey: "sidebar.help" },
];

// The feed is `/`, which is a prefix of every other path, so the root match has
// to be exact — otherwise the feed tab would light up on every page.
const isActive = (match: string) =>
  match === "/" ? route.path === "/" : route.path === match || route.path.startsWith(`${match}/`);

const brandContext = computed(() => {
  const activeGroup = groups.value.find((group) =>
    group.items.some((item) => isActive(item.match)),
  );
  if (activeGroup?.key === "marketplace") {
    return { label: "WATT", to: "/marketplace" };
  }
  return { label: "SOCIAL", to: "/" };
});

function leadItemInGroup(group: PrimaryNavGroup) {
  return group.items.find((item) => isActive(item.match)) ?? group.items[0]!;
}

function siblingItemsInGroup(group: PrimaryNavGroup) {
  const lead = leadItemInGroup(group);
  return group.items.filter((item) => item.href !== lead.href);
}

function openNavGroup(key: string) {
  if (closeNavTimer) {
    clearTimeout(closeNavTimer);
    closeNavTimer = null;
  }
  expandedGroup.value = key;
}

function scheduleCloseNavGroup(key: string) {
  if (closeNavTimer) clearTimeout(closeNavTimer);
  closeNavTimer = setTimeout(() => {
    if (expandedGroup.value === key) expandedGroup.value = null;
  }, 150);
}

function onLeadGroupClick(event: MouseEvent, key: string) {
  // First tap while collapsed expands the group; clicking while already open navigates.
  if (expandedGroup.value !== key) {
    event.preventDefault();
    openNavGroup(key);
  } else {
    expandedGroup.value = null;
  }
}

function closeMenuOutside(event: MouseEvent) {
  const target = event.target as Node;
  if (menuOpen.value && !menuRoot.value?.contains(target)) menuOpen.value = false;
  if (expandedGroup.value && !navRoot.value?.contains(target)) expandedGroup.value = null;
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    menuOpen.value = false;
    expandedGroup.value = null;
  }
}

function handleLogout() {
  menuOpen.value = false;
  auth.logout();
  void navigateTo("/");
}

function handleOpenCompose() {
  composeOpen.value = true;
}

onMounted(() => {
  document.addEventListener("click", closeMenuOutside);
  document.addEventListener("keydown", handleKeyDown);
  window.addEventListener("open-compose", handleOpenCompose);
});

onBeforeUnmount(() => {
  if (closeNavTimer) clearTimeout(closeNavTimer);
  document.removeEventListener("click", closeMenuOutside);
  document.removeEventListener("keydown", handleKeyDown);
  window.removeEventListener("open-compose", handleOpenCompose);
});

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false;
    expandedGroup.value = null;
  },
);
</script>
