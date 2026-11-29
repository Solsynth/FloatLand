<template>
  <div
    v-if="reactions.length > 0 || showAddButton"
    class="flex flex-wrap items-center gap-1.5"
  >
    <!-- Add reaction button (client-only to avoid Teleport to body SSR issues) -->
    <ClientOnly>
      <PopoverRoot v-if="showAddButton" v-model:open="showReactionPicker">
        <PopoverTrigger
          :class="
            props.inline
              ? 'btn btn-xs h-7 rounded-chip bg-base-100 px-2 text-faint hover:text-base-content'
              : 'react-trigger btn btn-ghost btn-xs h-7 gap-1 !pl-0'
          "
          :title="t('post.react')"
          :aria-label="t('post.react')"
          @click.stop
        >
          <IconSmilePlus class="size-3.5" aria-hidden="true" />
          <span v-if="!props.inline" class="text-xs">{{ t("post.react") }}</span>
        </PopoverTrigger>

        <PopoverPortal>
          <PopoverContent
            class="reaction-popover-content z-50 rounded-card bg-base-100 p-3 shadow-lg"
            :side-offset="8"
            side="top"
            align="start"
            :collision-padding="16"
          >
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="reaction in availableReactions"
                :key="reaction.symbol"
                type="button"
                class="flex flex-col items-center gap-1.5 rounded-chip p-2.5 transition-colors hover:bg-base-200"
                :class="{ 'bg-primary/12': isReactionSelected(reaction.symbol) }"
                :aria-label="reaction.label"
                :aria-pressed="isReactionSelected(reaction.symbol)"
                @click.stop="addReaction(reaction.symbol)"
              >
                <img
                  :src="`/images/stickers/${reaction.symbol}.webp`"
                  :alt="reaction.label"
                  class="size-9 object-contain"
                />
                <span class="text-2xs font-medium text-dim">
                  {{ reaction.label }}
                </span>
              </button>
            </div>
            <PopoverArrow class="fill-base-100" />
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
    </ClientOnly>

    <!-- Reaction chips -->
    <button
      v-for="reaction in displayReactions"
      :key="reaction.symbol"
      type="button"
      class="inline-flex items-center gap-1 font-medium transition-colors"
      :class="[
        props.compact
          ? 'h-5 rounded-full px-1.5 text-[11px]'
          : 'h-7 rounded-chip px-2 text-2xs',
        reaction.userReacted
          ? 'bg-primary/15 text-primary'
          : props.inline
            ? 'bg-base-100 text-dim hover:bg-base-200 hover:text-base-content'
            : 'bg-base-200 text-dim hover:bg-base-300 hover:text-base-content',
      ]"
      :disabled="props.readonly"
      @click.stop="toggleReaction(reaction)"
    >
      <img
        v-if="hasSticker(reaction.symbol)"
        :src="getStickerUrl(reaction.symbol)"
        :alt="getReactionLabel(reaction.symbol)"
        class="object-contain"
        :class="props.compact ? 'size-3.5' : 'size-4'"
      />
      <span v-else :class="props.compact ? 'text-xs leading-none' : 'text-sm leading-none'">{{
        getReactionEmoji(reaction.symbol)
      }}</span>
      <span class="numeric">{{ reaction.count }}</span>
    </button>

    <!-- More reactions indicator -->
    <button
      v-if="reactions.length > maxVisible"
      type="button"
      class="inline-flex items-center font-medium text-dim transition-colors hover:text-base-content"
      :class="[
        props.compact ? 'h-5 rounded-full px-1.5 text-[11px]' : 'h-7 rounded-chip px-2 text-2xs',
        props.inline ? 'bg-base-100 hover:bg-base-200' : 'bg-base-200 hover:bg-base-300',
      ]"
      :disabled="props.readonly"
      @click.stop="showAll = !showAll"
    >
      +{{ reactions.length - maxVisible }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { IconSmilePlus } from "#components";
import { camelToSnakeStr } from "~/utils/case";
import {
  PopoverArrow,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from "reka-ui";

interface Reaction {
  symbol: string;
  attitude: number;
  count: number;
  userReacted?: boolean;
}

interface Props {
  reactions: Reaction[];
  postId: string;
  showAddButton?: boolean;
  maxVisible?: number;
  /** Compact chip sizing for inline preview rows. */
  compact?: boolean;
  /** Icon-only trigger & raised-card ground chips for inline post action bars. */
  inline?: boolean;
  /** Display-only chips (no toggle). */
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showAddButton: true,
  maxVisible: 5,
  compact: false,
  inline: false,
  readonly: false,
});

const emit = defineEmits<{
  react: [symbol: string, attitude: number];
  remove: [symbol: string];
}>();

const showReactionPicker = ref(false);
const showAll = ref(false);

const { t } = useI18n();

const availableReactions = [
  // Positive (attitude: 0)
  { symbol: "thumb_up", emoji: "👍", label: "Like", attitude: 0 },
  { symbol: "heart", emoji: "❤️", label: "Love", attitude: 0 },
  { symbol: "clap", emoji: "👏", label: "Clap", attitude: 0 },
  { symbol: "laugh", emoji: "😂", label: "Laugh", attitude: 0 },
  { symbol: "party", emoji: "🎉", label: "Party", attitude: 0 },
  { symbol: "salute", emoji: "🫡", label: "Salute", attitude: 0 },
  // Neutral (attitude: 1)
  { symbol: "pray", emoji: "🙏", label: "Pray", attitude: 1 },
  { symbol: "hello", emoji: "👋", label: "Hello", attitude: 1 },
  { symbol: "shock", emoji: "😱", label: "Shock", attitude: 1 },
  { symbol: "confuse", emoji: "🧐", label: "Confused", attitude: 1 },
  { symbol: "cry", emoji: "😭", label: "Cry", attitude: 1 },
  { symbol: "speechless", emoji: "😶", label: "Speechless", attitude: 1 },
  { symbol: "ridicule", emoji: "😏", label: "Ridicule", attitude: 1 },
  // Negative (attitude: 2)
  { symbol: "angry", emoji: "😡", label: "Angry", attitude: 2 },
  { symbol: "thumb_down", emoji: "👎", label: "Dislike", attitude: 2 },
];

const stickerSymbols = new Set([
  "thumb_up",
  "heart",
  "clap",
  "party",
  "laugh",
  "cry",
  "angry",
  "confuse",
  "pray",
  "thumb_down",
  "thinking",
  "speechless",
  "hello",
  "eat",
  "onegai",
  "sleepy",
  "sorry",
  "ridicule",
  "salute",
  "shock",
]);

const displayReactions = computed(() => {
  if (showAll.value) return props.reactions;
  return props.reactions.slice(0, props.maxVisible);
});

function normalizeSymbol(symbol: string): string {
  return camelToSnakeStr(symbol).toLowerCase();
}

function hasSticker(symbol: string): boolean {
  return stickerSymbols.has(normalizeSymbol(symbol));
}

function getStickerUrl(symbol: string): string {
  return `/images/stickers/${normalizeSymbol(symbol)}.webp`;
}

function getReactionLabel(symbol: string): string {
  const normalized = normalizeSymbol(symbol);
  const reaction = availableReactions.find((r) => r.symbol === normalized);
  return reaction?.label || symbol;
}

function getReactionEmoji(symbol: string): string {
  const normalized = normalizeSymbol(symbol);
  const reaction = availableReactions.find((r) => r.symbol === normalized);
  return reaction?.emoji || "❓";
}

function toggleReaction(reaction: Reaction) {
  if (reaction.userReacted) {
    emit("remove", reaction.symbol);
  } else {
    emit("react", reaction.symbol, reaction.attitude || 0);
  }
}

function isReactionSelected(symbol: string): boolean {
  return props.reactions.some(
    (reaction) => reaction.symbol === symbol && reaction.userReacted,
  );
}

function addReaction(symbol: string) {
  if (isReactionSelected(symbol)) {
    emit("remove", symbol);
  } else {
    const reaction = availableReactions.find((r) => r.symbol === symbol);
    emit("react", symbol, reaction?.attitude ?? 0);
  }
  showReactionPicker.value = false;
}

</script>

<style scoped>
/* React "Add reaction" trigger: pull icon flush to content edge.
   DaisyUI `btn` adds 1px border-left that nudges the icon 1px right. */
.react-trigger {
  border-left: none;
}

:global(.reaction-popover-content) {
  transform-origin: var(--reka-popover-content-transform-origin);
}

:global(.reaction-popover-content[data-state="open"]) {
  animation: reactionPopoverOpen 160ms ease-out;
}

:global(.reaction-popover-content[data-state="closed"]) {
  animation: reactionPopoverClose 100ms ease-in;
}

@keyframes reactionPopoverOpen {
  from {
    opacity: 0;
    transform: scale(0.96) translateY(4px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes reactionPopoverClose {
  from {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
  to {
    opacity: 0;
    transform: scale(0.96) translateY(4px);
  }
}
</style>

