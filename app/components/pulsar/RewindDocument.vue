<template>
  <div class="space-y-4">
    <!-- Playback (pulsar) -->
    <section v-if="payloads.pulsar" class="plate p-4 space-y-3">
      <h3 class="flex items-center gap-2 text-sm font-semibold">
        <IconHeadphones class="size-4 text-primary" />
        Listening &amp; Playing
      </h3>
      <div class="flex flex-wrap gap-4">
        <div class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ payloads.pulsar.total_scrobbles ?? 0 }}</div>
          <div class="text-[11px] text-dim">Scrobbles</div>
        </div>
        <div class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ formatDuration(payloads.pulsar.total_seconds ?? 0) }}</div>
          <div class="text-[11px] text-dim">Time</div>
        </div>
      </div>
      <div v-if="payloads.pulsar.top_items?.length" class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div
          v-for="(item, idx) in payloads.pulsar.top_items.slice(0, 8)"
          :key="idx"
          class="flex items-center gap-2.5 rounded-xl bg-base-200/60 p-2"
        >
          <div class="w-5 text-center text-xs font-bold text-dim">{{ idx + 1 }}</div>
          <FileImage
            v-if="item.artwork_url"
            :file="item.artwork_url"
            :alt="item.title"
            class="h-10 w-10 shrink-0 rounded-lg object-cover"
          />
          <div v-else class="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-base-300">
            <IconMusic class="size-4 text-dim" />
          </div>
          <div class="min-w-0">
            <div class="truncate text-[13px] font-semibold">{{ item.title }}</div>
            <div class="truncate text-[11px] text-dim">
              {{ item.subtitle || item.domain || '' }} · {{ item.count }} plays
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Social (sphere) -->
    <section v-if="payloads.sphere" class="plate p-4 space-y-3">
      <h3 class="flex items-center gap-2 text-sm font-semibold">
        <IconPenLine class="size-4 text-secondary" />
        Writing &amp; Posting
      </h3>
      <div class="flex flex-wrap gap-4">
        <div class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ payloads.sphere.total_post_count ?? 0 }}</div>
          <div class="text-[11px] text-dim">Posts</div>
        </div>
        <div class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ payloads.sphere.total_upvote_count ?? 0 }}</div>
          <div class="text-[11px] text-dim">Upvotes</div>
        </div>
        <div v-if="payloads.sphere.most_productive_day" class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ payloads.sphere.most_productive_day.post_count }}</div>
          <div class="text-[11px] text-dim">Busiest day ({{ payloads.sphere.most_productive_day.date }})</div>
        </div>
      </div>
      <div v-if="payloads.sphere.top_words?.length" class="flex flex-wrap gap-1.5">
        <span
          v-for="word in payloads.sphere.top_words.slice(0, 12)"
          :key="word.word"
          class="chip"
        >{{ word.word }} · {{ word.count }}</span>
      </div>
    </section>

    <!-- Identity activity (stargate) -->
    <section v-if="payloads.stargate" class="plate p-4 space-y-3">
      <h3 class="flex items-center gap-2 text-sm font-semibold">
        <IconCalendarCheck class="size-4 text-accent" />
        Daily Rhythm
      </h3>
      <div class="flex flex-wrap gap-4">
        <div class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ payloads.stargate.max_check_in_streak ?? 0 }}</div>
          <div class="text-[11px] text-dim">Longest check-in streak</div>
        </div>
        <div v-if="payloads.stargate.most_active_weekday" class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold">{{ payloads.stargate.most_active_weekday }}</div>
          <div class="text-[11px] text-dim">Most active on</div>
        </div>
        <div v-if="payloads.stargate.latest_active_time" class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ payloads.stargate.latest_active_time }}</div>
          <div class="text-[11px] text-dim">Latest night owl moment</div>
        </div>
      </div>
    </section>

    <!-- Notifications (metoer) -->
    <section v-if="payloads.metoer" class="plate p-4 space-y-3">
      <h3 class="flex items-center gap-2 text-sm font-semibold">
        <IconBell class="size-4 text-warning" />
        Notifications
      </h3>
      <div class="flex flex-wrap gap-4">
        <div class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ payloads.metoer.total_count ?? 0 }}</div>
          <div class="text-[11px] text-dim">Received</div>
        </div>
        <div v-if="payloads.metoer.top_topic" class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold">{{ payloads.metoer.top_topic }}</div>
          <div class="text-[11px] text-dim">Loudest topic</div>
        </div>
      </div>
    </section>

    <!-- Storage (drive) -->
    <section v-if="payloads.drive" class="plate p-4 space-y-3">
      <h3 class="flex items-center gap-2 text-sm font-semibold">
        <IconHardDrive class="size-4 text-info" />
        Files &amp; Storage
      </h3>
      <div class="flex flex-wrap gap-4">
        <div class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ payloads.drive.file_count ?? 0 }}</div>
          <div class="text-[11px] text-dim">Files uploaded</div>
        </div>
        <div class="rounded-xl bg-base-200/80 px-4 py-2.5 text-center">
          <div class="text-lg font-extrabold tabular-nums">{{ formatBytes(payloads.drive.total_bytes ?? 0) }}</div>
          <div class="text-[11px] text-dim">Stored</div>
        </div>
      </div>
    </section>

    <!-- Empty -->
    <div v-if="!hasAnyPayload" class="plate p-8 text-center text-sm text-dim">
      Nothing recorded for this year yet.
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RewindEntry } from '~/types/rewind'

const props = defineProps<{ entry: RewindEntry }>()

const payloads = computed(() => {
  const data = props.entry.data ?? {}
  return {
    pulsar: data.pulsar,
    sphere: data.sphere,
    stargate: data.stargate,
    metoer: data.metoer,
    drive: data.drive,
  }
})

const hasAnyPayload = computed(() => Object.values(payloads.value).some(Boolean))

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours >= 24) {
    const days = Math.floor(hours / 24)
    return `${days}d ${hours % 24}h`
  }
  return `${hours}h ${minutes}m`
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}
</script>
