import {
  IconCompass,
  IconBuilding,
  IconTag,
  IconFolder,
  IconShoppingBag,
} from "#components";
import type { Component } from "vue";

export interface PrimaryNavItem {
  icon: Component;
  labelKey: string;
  href: string;
  /** A route prefix that keeps the item marked while a child page is open. */
  match: string;
}

export interface PrimaryNavGroup {
  key: string;
  labelKey: string;
  items: PrimaryNavItem[];
}

/**
 * The explorer's nav, organized into two parts:
 * 1. Social — reading surfaces for posts, realms, categories, and tags.
 * 2. Marketplace — public catalog and releases.
 */
export function useMainNav() {
  const groups = computed<PrimaryNavGroup[]>(() => [
    {
      key: "social",
      labelKey: "nav.social",
      items: [
        { icon: IconCompass, labelKey: "nav.timeline", href: "/", match: "/" },
        { icon: IconBuilding, labelKey: "nav.realms", href: "/realms", match: "/realms" },
        { icon: IconFolder, labelKey: "nav.categories", href: "/categories", match: "/categories" },
        { icon: IconTag, labelKey: "nav.tags", href: "/tags", match: "/tags" },
      ],
    },
    {
      key: "marketplace",
      labelKey: "nav.marketplace",
      items: [
        { icon: IconShoppingBag, labelKey: "nav.marketplace", href: "/marketplace", match: "/marketplace" },
      ],
    },
  ]);

  const items = computed<PrimaryNavItem[]>(() =>
    groups.value.flatMap((group) => group.items),
  );

  return { groups, items };
}
