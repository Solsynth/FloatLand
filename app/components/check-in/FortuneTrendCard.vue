<template>
  <div class="plate p-4 sm:p-5">
    <div class="mb-3 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <IconTrendingUp class="size-4 text-primary" aria-hidden="true" />
        <h3 class="text-xs font-bold uppercase tracking-[0.08em] text-dim">
          {{ t('fortune.title') }}
        </h3>
      </div>

      <div class="flex items-center gap-2">
        <span
          v-if="latestPoint"
          class="chip chip-active !px-2 !py-0.5 !text-[11px]"
        >
          {{ levelLabels[latestPoint.level] ?? "—" }}
        </span>
        <span class="mono-id">{{ monthLabel }}</span>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-2 py-2" aria-busy="true">
      <span class="skeleton h-24 w-full rounded-chip" aria-hidden="true" />
      <div class="flex justify-between">
        <span class="skeleton h-2.5 w-12" aria-hidden="true" />
        <span class="skeleton h-2.5 w-12" aria-hidden="true" />
      </div>
    </div>

    <!-- Error -->
    <div
      v-else-if="error"
      class="note note-error text-center"
      role="alert"
    >
      {{ error }}
    </div>

    <!-- Empty -->
    <div
      v-else-if="dataPoints.length === 0"
      class="rounded-chip bg-base-100/75 px-4 py-6 text-center text-xs text-faint"
    >
      {{ t('fortune.empty') }}
    </div>

    <!-- Chart -->
    <div v-else class="rounded-chip bg-base-100/75 p-3">
      <svg
        :viewBox="`0 0 ${svgWidth} ${svgHeight}`"
        class="h-28 w-full overflow-visible"
        role="img"
        :aria-label="t('fortune.aria', { month: monthLabel })"
      >
        <defs>
          <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.28" />
            <stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0.02" />
          </linearGradient>
        </defs>

        <!-- Subtle level guide lines (Awful -> Lucky) -->
        <line
          v-for="row in guideRows"
          :key="row"
          :x1="padX"
          :x2="svgWidth - padX"
          :y1="levelToY(row)"
          :y2="levelToY(row)"
          stroke="var(--color-line-soft)"
          stroke-width="1"
          stroke-dasharray="3 4"
        />

        <path v-if="areaPath" :d="areaPath" :fill="`url(#${gradientId})`" />

        <path
          v-if="linePath"
          :d="linePath"
          fill="none"
          stroke="var(--color-primary)"
          stroke-width="2.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <circle
          v-for="(pt, i) in points"
          :key="i"
          :cx="pt.x"
          :cy="pt.y"
          r="3.75"
          fill="var(--color-primary)"
          stroke="var(--color-base-100)"
          stroke-width="2"
        >
          <title>{{ formatShortDate(pt.date) }} · {{ levelLabels[pt.level] ?? pt.level }}</title>
        </circle>
      </svg>

      <div class="mt-2 flex items-center justify-between text-[11px] text-faint">
        <span class="mono-id">{{ formatShortDate(dataPoints[0]!.date) }}</span>
        <span v-if="dataPoints.length > 2" class="mono-id">
          {{ formatShortDate(dataPoints[Math.floor(dataPoints.length / 2)]!.date) }}
        </span>
        <span v-if="dataPoints.length > 1" class="mono-id">
          {{ formatShortDate(dataPoints[dataPoints.length - 1]!.date) }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IconTrendingUp } from "#components";
import { fetchEventCalendar } from "~/utils/api";

const props = defineProps<{
  username?: string;
}>();

const { t, locale } = useI18n();
const loading = ref(true);
const error = ref<string | null>(null);
const dataPoints = ref<{ date: Date; level: number }[]>([]);

const levelLabels = computed(() =>
  [0, 1, 2, 3, 4, 5].map((level) => t(`fortune.level${level}`)),
);
const guideRows = [0, 2.5, 5];

const now = new Date();
const year = now.getFullYear();
const month = now.getMonth() + 1;
const monthLabel = computed(() =>
  now.toLocaleDateString(locale.value, {
    month: "short",
    year: "numeric",
  }),
);

const gradientId = `fortune-grad-${useId()}`;

const svgWidth = 480;
const svgHeight = 112;
const padX = 12;
const padY = 12;

function levelToY(level: number): number {
  const clamped = Math.min(5, Math.max(0, level));
  return svgHeight - padY - (clamped / 5) * (svgHeight - padY * 2);
}

const latestPoint = computed(() =>
  dataPoints.value.length > 0
    ? dataPoints.value[dataPoints.value.length - 1]
    : null,
);

const points = computed(() => {
  const pts = dataPoints.value;
  if (pts.length === 0) return [];
  if (pts.length === 1) {
    return [
      {
        x: svgWidth / 2,
        y: levelToY(pts[0]!.level),
        date: pts[0]!.date,
        level: pts[0]!.level,
      },
    ];
  }

  const usableWidth = svgWidth - padX * 2;
  return pts.map((pt, i) => ({
    x: padX + (i / (pts.length - 1)) * usableWidth,
    y: levelToY(pt.level),
    date: pt.date,
    level: pt.level,
  }));
});

const linePath = computed(() => {
  const pts = points.value;
  if (pts.length < 2) return "";

  let d = `M ${pts[0]!.x} ${pts[0]!.y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1]!;
    const curr = pts[i]!;
    const cpx1 = prev.x + (curr.x - prev.x) * 0.4;
    const cpx2 = prev.x + (curr.x - prev.x) * 0.6;
    d += ` C ${cpx1} ${prev.y} ${cpx2} ${curr.y} ${curr.x} ${curr.y}`;
  }
  return d;
});

const areaPath = computed(() => {
  const pts = points.value;
  if (pts.length < 2) return "";
  const baseline = svgHeight - padY;
  const last = pts[pts.length - 1]!;
  const first = pts[0]!;
  return `${linePath.value} L ${last.x} ${baseline} L ${first.x} ${baseline} Z`;
});

function formatShortDate(date: Date): string {
  return date.toLocaleDateString(locale.value, { month: "short", day: "numeric" });
}

async function loadData() {
  loading.value = true;
  error.value = null;
  try {
    const entries = await fetchEventCalendar({
      year,
      month,
      username: props.username,
    });
    const withResults = entries
      .filter((e) => e.checkInResult != null)
      .map((e) => ({
        date: new Date(e.date),
        level: e.checkInResult!.level,
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    dataPoints.value = withResults;
  } catch (err) {
    error.value = err instanceof Error ? err.message : t('fortune.failed');
  } finally {
    loading.value = false;
  }
}

watch(
  () => props.username,
  () => {
    void loadData();
  },
  { immediate: true },
);
</script>
