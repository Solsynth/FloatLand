<template>
  <svg
    :viewBox="viewBox"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="pointer-events-none select-none"
    aria-hidden="true"
  >
    <defs>
      <radialGradient :id="`${uid}-glow`" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.22" />
        <stop offset="55%" stop-color="var(--color-accent)" stop-opacity="0.08" />
        <stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0" />
      </radialGradient>
      <linearGradient :id="`${uid}-ring`" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.55" />
        <stop offset="50%" stop-color="var(--color-accent)" stop-opacity="0.22" />
        <stop offset="100%" stop-color="var(--color-info)" stop-opacity="0.45" />
      </linearGradient>
    </defs>

    <!-- Soft atmospheric aura -->
    <circle :cx="cx" :cy="cy" :r="maxR * 0.92" :fill="`url(#${uid}-glow)`" class="orrery-aura" />

    <!-- Subtle cardinal axis crosshairs (hero & emblem only) -->
    <g v-if="variant !== 'compact'" opacity="0.22" stroke="var(--console-line)" stroke-width="0.75">
      <line :x1="cx - maxR" :y1="cy" :x2="cx + maxR" :y2="cy" stroke-dasharray="2 6" />
      <line :x1="cx" :y1="cy - maxR" :x2="cx" :y2="cy + maxR" stroke-dasharray="2 6" />
    </g>

    <!-- Outer dashed ecliptic ring -->
    <g class="orrery-orbit-slow" :style="{ transformOrigin: `${cx}px ${cy}px` }">
      <circle
        :cx="cx"
        :cy="cy"
        :r="maxR * 0.88"
        :stroke="`url(#${uid}-ring)`"
        stroke-width="1"
        stroke-dasharray="4 8"
        class="orrery-ring"
      />
      <!-- Outer planetary node -->
      <g :transform="`rotate(${angles.outer} ${cx} ${cy})`">
        <circle :cx="cx + maxR * 0.88" :cy="cy" r="4.5" fill="var(--color-primary)" class="orrery-node" />
        <circle :cx="cx + maxR * 0.88" :cy="cy" r="9.5" stroke="var(--color-primary)" stroke-opacity="0.3" stroke-width="1" />
      </g>
      <!-- Opposite minor node -->
      <g :transform="`rotate(${angles.outer + 155} ${cx} ${cy})`">
        <circle :cx="cx + maxR * 0.88" :cy="cy" r="2.5" fill="var(--color-info)" opacity="0.75" />
      </g>
    </g>

    <!-- Middle tilted elliptical orbit -->
    <g class="orrery-orbit-rev" :style="{ transformOrigin: `${cx}px ${cy}px` }">
      <ellipse
        :cx="cx"
        :cy="cy"
        :rx="maxR * 0.72"
        :ry="maxR * 0.44"
        :transform="`rotate(${angles.tilt} ${cx} ${cy})`"
        stroke="var(--color-accent)"
        stroke-opacity="0.38"
        stroke-width="1"
        class="orrery-ring"
      />
      <circle
        :cx="cx"
        :cy="cy"
        :r="maxR * 0.62"
        stroke="var(--console-line)"
        stroke-opacity="0.35"
        stroke-width="0.9"
        class="orrery-ring"
      />
      <g :transform="`rotate(${angles.middle} ${cx} ${cy})`">
        <circle :cx="cx + maxR * 0.62" :cy="cy" r="3.5" fill="var(--color-accent)" class="orrery-node" />
        <circle :cx="cx + maxR * 0.62" :cy="cy" r="7" stroke="var(--color-accent)" stroke-opacity="0.28" stroke-width="1" />
      </g>
    </g>

    <!-- Inner orbit -->
    <g class="orrery-orbit-fast" :style="{ transformOrigin: `${cx}px ${cy}px` }">
      <circle
        :cx="cx"
        :cy="cy"
        :r="maxR * 0.38"
        stroke="var(--color-primary)"
        stroke-opacity="0.32"
        stroke-width="1"
        stroke-dasharray="1 5"
        class="orrery-ring"
      />
      <g :transform="`rotate(${angles.inner} ${cx} ${cy})`">
        <circle :cx="cx + maxR * 0.38" :cy="cy" r="2.75" fill="var(--color-warning)" opacity="0.85" />
      </g>
    </g>

    <!-- Delicate 4-point star sparkles -->
    <g v-for="(star, idx) in stars" :key="idx" class="orrery-star" :opacity="star.opacity">
      <path
        :d="starPath(star.x, star.y, star.size)"
        :fill="star.color"
      />
    </g>
  </svg>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    variant?: 'hero' | 'compact' | 'emblem'
    seed?: number
  }>(),
  {
    variant: 'hero',
    seed: 2026,
  },
)

const uid = useId()

const size = computed(() => {
  if (props.variant === 'compact') return 260
  if (props.variant === 'emblem') return 360
  return 560
})

const viewBox = computed(() => `0 0 ${size.value} ${size.value}`)
const cx = computed(() => size.value / 2)
const cy = computed(() => size.value / 2)
const maxR = computed(() => size.value * 0.46)

const angles = computed(() => {
  const s = Math.abs(props.seed || 2026)
  return {
    outer: (s * 47) % 360,
    middle: (s * 113 + 80) % 360,
    inner: (s * 197 + 210) % 360,
    tilt: -24 + ((s * 13) % 48),
  }
})

const stars = computed(() => {
  const s = size.value
  const base = [
    { rx: 0.16, ry: 0.22, size: 5.5, opacity: 0.65, color: 'var(--color-primary)' },
    { rx: 0.84, ry: 0.19, size: 4.5, opacity: 0.55, color: 'var(--color-accent)' },
    { rx: 0.86, ry: 0.78, size: 6, opacity: 0.6, color: 'var(--color-info)' },
    { rx: 0.18, ry: 0.81, size: 4, opacity: 0.48, color: 'var(--color-warning)' },
    { rx: 0.52, ry: 0.09, size: 3.5, opacity: 0.45, color: 'var(--color-primary)' },
  ]
  const count = props.variant === 'compact' ? 3 : base.length
  return base.slice(0, count).map((item) => ({
    x: item.rx * s,
    y: item.ry * s,
    size: props.variant === 'compact' ? item.size * 0.72 : item.size,
    opacity: item.opacity,
    color: item.color,
  }))
})

function starPath(x: number, y: number, r: number): string {
  const inner = r * 0.28
  return `M ${x} ${y - r} Q ${x} ${y - inner} ${x + r} ${y} Q ${x + inner} ${y} ${x} ${y + r} Q ${x} ${y + inner} ${x - r} ${y} Q ${x - inner} ${y} ${x} ${y - r} Z`
}
</script>
