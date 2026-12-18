<template>
  <svg
    viewBox="0 0 240 240"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="rewind-motif pointer-events-none select-none"
    aria-hidden="true"
  >
    <!-- Prologue: Constellation open arc -->
    <g v-if="motif === 'prologue'" stroke="var(--color-primary)" stroke-width="1.2">
      <path d="M 32 168 A 96 96 0 0 1 208 168" stroke-opacity="0.35" stroke-dasharray="3 6" />
      <path d="M 56 168 A 72 72 0 0 1 184 168" stroke-opacity="0.5" />
      <circle cx="120" cy="72" r="4" fill="var(--color-primary)" fill-opacity="0.7" />
      <circle cx="66" cy="118" r="2.5" fill="var(--color-accent)" />
      <circle cx="174" cy="118" r="2.5" fill="var(--color-info)" />
      <path d="M 66 118 L 120 72 L 174 118" stroke-opacity="0.28" />
    </g>

    <!-- Pulsar: Vinyl grooves & soundwave -->
    <g v-else-if="motif === 'pulsar'">
      <circle cx="120" cy="120" r="88" stroke="var(--color-primary)" stroke-opacity="0.22" stroke-width="1" />
      <circle cx="120" cy="120" r="68" stroke="var(--color-primary)" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="14 8" />
      <circle cx="120" cy="120" r="48" stroke="var(--color-accent)" stroke-opacity="0.38" stroke-width="1.1" />
      <circle cx="120" cy="120" r="20" stroke="var(--color-primary)" stroke-opacity="0.55" stroke-width="1.2" />
      <circle cx="120" cy="120" r="4" fill="var(--color-primary)" />
      <path
        d="M 24 120 Q 48 92 72 120 T 120 120 T 168 120 T 216 120"
        stroke="var(--color-primary)"
        stroke-opacity="0.45"
        stroke-width="1.4"
      />
    </g>

    <!-- Sphere: Editorial nib & orbital ink lines -->
    <g v-else-if="motif === 'sphere'">
      <path
        d="M 40 184 C 72 140 104 92 192 48"
        stroke="var(--color-secondary)"
        stroke-opacity="0.45"
        stroke-width="1.4"
      />
      <path
        d="M 52 196 C 98 164 134 128 202 82"
        stroke="var(--color-primary)"
        stroke-opacity="0.28"
        stroke-width="1"
        stroke-dasharray="4 6"
      />
      <circle cx="192" cy="48" r="5" fill="var(--color-primary)" fill-opacity="0.65" />
      <circle cx="116" cy="112" r="3" fill="var(--color-accent)" />
      <rect x="44" y="60" width="64" height="82" rx="12" stroke="var(--console-line)" stroke-opacity="0.32" stroke-width="1" />
      <line x1="58" y1="84" x2="94" y2="84" stroke="var(--console-line)" stroke-opacity="0.4" stroke-width="1.2" />
      <line x1="58" y1="98" x2="88" y2="98" stroke="var(--console-line)" stroke-opacity="0.3" stroke-width="1.2" />
      <line x1="58" y1="112" x2="80" y2="112" stroke="var(--console-line)" stroke-opacity="0.25" stroke-width="1.2" />
    </g>

    <!-- Stargate: Sundial horizon & crescent -->
    <g v-else-if="motif === 'stargate'">
      <path d="M 28 164 A 92 92 0 0 1 212 164" stroke="var(--color-accent)" stroke-opacity="0.42" stroke-width="1.3" />
      <path d="M 54 164 A 66 66 0 0 1 186 164" stroke="var(--color-primary)" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="3 5" />
      <line x1="20" y1="164" x2="220" y2="164" stroke="var(--console-line)" stroke-opacity="0.4" stroke-width="1" />
      <circle cx="120" cy="72" r="14" stroke="var(--color-warning)" stroke-opacity="0.55" stroke-width="1.3" />
      <path
        d="M 176 82 A 14 14 0 1 0 194 100 A 11 11 0 1 1 176 82 Z"
        fill="var(--color-accent)"
        fill-opacity="0.55"
      />
    </g>

    <!-- Metoer: Meteor shower streaks -->
    <g v-else-if="motif === 'metoer'">
      <line x1="188" y1="42" x2="104" y2="126" stroke="var(--color-warning)" stroke-opacity="0.55" stroke-width="1.5" stroke-linecap="round" />
      <line x1="204" y1="92" x2="136" y2="160" stroke="var(--color-primary)" stroke-opacity="0.4" stroke-width="1.2" stroke-linecap="round" />
      <line x1="138" y1="44" x2="62" y2="120" stroke="var(--color-accent)" stroke-opacity="0.35" stroke-width="1" stroke-linecap="round" />
      <circle cx="104" cy="126" r="4" fill="var(--color-warning)" fill-opacity="0.75" />
      <circle cx="136" cy="160" r="3" fill="var(--color-primary)" fill-opacity="0.65" />
      <circle cx="62" cy="120" r="2.5" fill="var(--color-accent)" fill-opacity="0.6" />
    </g>

    <!-- Messager: Intersecting acoustic ripples -->
    <g v-else-if="motif === 'messager'">
      <circle cx="92" cy="120" r="56" stroke="var(--color-primary)" stroke-opacity="0.35" stroke-width="1.2" />
      <circle cx="92" cy="120" r="34" stroke="var(--color-primary)" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="3 5" />
      <circle cx="148" cy="120" r="56" stroke="var(--color-info)" stroke-opacity="0.35" stroke-width="1.2" />
      <circle cx="148" cy="120" r="34" stroke="var(--color-info)" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="3 5" />
      <circle cx="120" cy="120" r="4" fill="var(--color-primary)" fill-opacity="0.7" />
    </g>

    <!-- Drive: Concentric archive platters -->
    <g v-else-if="motif === 'drive'">
      <ellipse cx="120" cy="84" rx="74" ry="26" stroke="var(--color-info)" stroke-opacity="0.45" stroke-width="1.2" />
      <ellipse cx="120" cy="120" rx="74" ry="26" stroke="var(--color-primary)" stroke-opacity="0.32" stroke-width="1.1" />
      <ellipse cx="120" cy="156" rx="74" ry="26" stroke="var(--console-line)" stroke-opacity="0.35" stroke-width="1" />
      <line x1="46" y1="84" x2="46" y2="156" stroke="var(--console-line)" stroke-opacity="0.25" stroke-width="1" />
      <line x1="194" y1="84" x2="194" y2="156" stroke="var(--console-line)" stroke-opacity="0.25" stroke-width="1" />
    </g>

    <!-- Valve: Stacked architectural planes -->
    <g v-else-if="motif === 'valve'">
      <polygon points="120,44 196,86 120,128 44,86" stroke="var(--color-primary)" stroke-opacity="0.48" stroke-width="1.2" />
      <polygon points="120,82 196,124 120,166 44,124" stroke="var(--color-accent)" stroke-opacity="0.35" stroke-width="1.1" />
      <polygon points="120,120 196,162 120,204 44,162" stroke="var(--console-line)" stroke-opacity="0.32" stroke-width="1" />
    </g>

    <!-- Ideask: Connected milestone constellation -->
    <g v-else-if="motif === 'ideask'">
      <path d="M 48 164 L 96 124 L 142 140 L 194 74" stroke="var(--color-secondary)" stroke-opacity="0.45" stroke-width="1.3" />
      <circle cx="48" cy="164" r="5" stroke="var(--color-primary)" stroke-width="1.3" />
      <circle cx="96" cy="124" r="5" fill="var(--color-primary)" fill-opacity="0.6" />
      <circle cx="142" cy="140" r="5" stroke="var(--color-accent)" stroke-width="1.3" />
      <circle cx="194" cy="74" r="7" fill="var(--color-success)" fill-opacity="0.65" />
    </g>

    <!-- Flywheel: Shielded cryptographic rings -->
    <g v-else-if="motif === 'flywheel'">
      <polygon points="120,40 189,80 189,160 120,200 51,160 51,80" stroke="var(--color-info)" stroke-opacity="0.38" stroke-width="1.2" />
      <polygon points="120,64 168,92 168,148 120,176 72,148 72,92" stroke="var(--color-primary)" stroke-opacity="0.45" stroke-width="1.1" stroke-dasharray="5 5" />
      <circle cx="120" cy="120" r="16" stroke="var(--color-info)" stroke-opacity="0.55" stroke-width="1.2" />
    </g>

    <!-- Persona: Neural star-lattice -->
    <g v-else-if="motif === 'persona'">
      <g stroke="var(--color-accent)" stroke-opacity="0.32" stroke-width="1">
        <line x1="60" y1="84" x2="120" y2="62" />
        <line x1="120" y1="62" x2="182" y2="96" />
        <line x1="60" y1="84" x2="120" y2="128" />
        <line x1="182" y1="96" x2="120" y2="128" />
        <line x1="120" y1="128" x2="82" y2="180" />
        <line x1="120" y1="128" x2="168" y2="174" />
        <line x1="82" y1="180" x2="168" y2="174" />
      </g>
      <circle cx="60" cy="84" r="4" fill="var(--color-primary)" fill-opacity="0.65" />
      <circle cx="120" cy="62" r="4.5" fill="var(--color-accent)" fill-opacity="0.7" />
      <circle cx="182" cy="96" r="3.5" fill="var(--color-info)" fill-opacity="0.65" />
      <circle cx="120" cy="128" r="6" fill="var(--color-primary)" fill-opacity="0.8" />
      <circle cx="82" cy="180" r="3.5" fill="var(--color-accent)" fill-opacity="0.55" />
      <circle cx="168" cy="174" r="4" fill="var(--color-primary)" fill-opacity="0.55" />
    </g>

    <!-- Express: Faceted emblem -->
    <g v-else-if="motif === 'express'">
      <polygon points="120,42 192,120 120,198 48,120" stroke="var(--color-primary)" stroke-opacity="0.42" stroke-width="1.2" />
      <polygon points="120,72 162,120 120,168 78,120" stroke="var(--color-warning)" stroke-opacity="0.4" stroke-width="1.1" />
      <line x1="120" y1="42" x2="120" y2="198" stroke="var(--console-line)" stroke-opacity="0.25" stroke-width="1" />
      <line x1="48" y1="120" x2="192" y2="120" stroke="var(--console-line)" stroke-opacity="0.25" stroke-width="1" />
    </g>

    <!-- ElecPostal: Postal trajectory arc -->
    <g v-else-if="motif === 'elecpostal'">
      <path d="M 32 168 Q 120 44 206 96" stroke="var(--color-secondary)" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="4 6" />
      <polygon points="208,96 178,86 188,104 178,114" stroke="var(--color-primary)" stroke-opacity="0.65" stroke-width="1.2" fill="var(--color-primary)" fill-opacity="0.16" />
      <circle cx="32" cy="168" r="3.5" fill="var(--color-accent)" fill-opacity="0.65" />
    </g>

    <!-- Epilogue: Horizon sunrise -->
    <g v-else>
      <path d="M 24 156 Q 120 82 216 156" stroke="var(--color-primary)" stroke-opacity="0.42" stroke-width="1.3" />
      <line x1="16" y1="156" x2="224" y2="156" stroke="var(--console-line)" stroke-opacity="0.38" stroke-width="1" />
      <circle cx="120" cy="118" r="18" stroke="var(--color-warning)" stroke-opacity="0.48" stroke-width="1.2" stroke-dasharray="2 4" />
    </g>
  </svg>
</template>

<script setup lang="ts">
export type RewindMotif =
  | 'prologue'
  | 'pulsar'
  | 'sphere'
  | 'stargate'
  | 'metoer'
  | 'messager'
  | 'drive'
  | 'valve'
  | 'ideask'
  | 'flywheel'
  | 'persona'
  | 'express'
  | 'elecpostal'
  | 'epilogue'

defineProps<{ motif: RewindMotif }>()
</script>
