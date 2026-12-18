<template>
  <div ref="rootRef" class="rewind-story relative mx-auto w-full max-w-5xl px-page pb-24 sm:px-page-wide">
    <!-- Subtle top reading progress line (visible once scrolling begins) -->
    <div
      v-if="chapters.length > 1"
      class="pointer-events-none fixed inset-x-0 top-14 z-30 h-[2px] bg-transparent"
      aria-hidden="true"
    >
      <div
        ref="progressBarRef"
        class="h-full origin-left bg-primary/70"
        style="transform: scaleX(0)"
      />
    </div>

    <!-- Desktop floating chapter rail -->
    <nav
      v-if="chapters.length > 1"
      aria-label="Story chapters"
      class="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      <button
        v-for="chapter in chapters"
        :key="chapter.id"
        type="button"
        class="group flex items-center gap-2.5 py-0.5 text-right transition-colors"
        :aria-current="activeChapterId === chapter.id ? 'true' : undefined"
        @click="scrollToChapter(chapter.id)"
      >
        <span
          class="text-[11px] font-medium transition-all duration-200"
          :class="
            activeChapterId === chapter.id
              ? 'translate-x-0 text-base-content opacity-100'
              : 'translate-x-1 text-faint opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
          "
        >
          {{ chapter.title }}
        </span>
        <span
          class="block rounded-full transition-all duration-200"
          :class="
            activeChapterId === chapter.id
              ? 'h-2.5 w-2.5 bg-primary shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-primary)_18%,transparent)]'
              : 'h-1.5 w-1.5 bg-line group-hover:bg-dim'
          "
        />
      </button>
    </nav>

    <!-- ═══════════════════════════════════════════════════════════════════
         OPENING ACT · YEAR COVER
         ═══════════════════════════════════════════════════════════════════ -->
    <header
      v-if="showHero"
      id="chapter-cover"
      data-chapter="cover"
      class="rewind-hero relative flex min-h-[68vh] flex-col justify-between overflow-hidden py-6 sm:min-h-[76vh] sm:py-10"
    >
      <!-- Top utility bar slot (back link, year switcher, visibility pill) -->
      <div class="relative z-10">
        <slot name="hero-top" />
      </div>

      <!-- Centerpiece: Solar Orrery SVG + Monumental Year -->
      <div class="relative my-auto flex flex-col items-center justify-center py-12 text-center sm:py-16">
        <RewindOrrerySvg
          variant="hero"
          :seed="entry.year"
          class="rewind-hero-orrery absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 opacity-90 sm:h-[480px] sm:w-[480px]"
        />

        <div class="relative z-10 flex flex-col items-center">
          <div class="rewind-hero-kicker mb-3 inline-flex items-center gap-2 rounded-full bg-raised/90 px-3.5 py-1 text-xs font-semibold text-dim backdrop-blur-sm">
            <span class="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Solar Network Rewind</span>
          </div>

          <h1
            class="rewind-hero-year overflow-hidden font-extrabold leading-[0.88] tracking-[-0.045em] text-base-content"
            style="font-size: clamp(4.75rem, 16vw, 9.5rem)"
          >
            <span class="rewind-hero-year-inner inline-block tabular-nums">{{ entry.year }}</span>
          </h1>

          <p class="rewind-hero-sub mt-5 max-w-md text-[15px] leading-relaxed text-dim sm:text-base">
            {{ subtitle || defaultSubtitle }}
          </p>

          <div
            v-if="activeServiceNames.length"
            class="rewind-hero-meta mt-5 flex flex-wrap items-center justify-center gap-1.5"
          >
            <span class="rounded-chip bg-raised/85 px-2.5 py-1 font-mono text-[11px] text-faint">
              {{ activeServiceNames.length }} {{ activeServiceNames.length === 1 ? 'chapter' : 'chapters' }}
            </span>
            <span
              v-for="name in activeServiceNames.slice(0, 4)"
              :key="name"
              class="rounded-chip bg-raised/70 px-2.5 py-1 text-[11px] text-dim"
            >
              {{ name }}
            </span>
            <span
              v-if="activeServiceNames.length > 4"
              class="rounded-chip bg-raised/70 px-2.5 py-1 text-[11px] text-faint"
            >
              +{{ activeServiceNames.length - 4 }} more
            </span>
          </div>
        </div>
      </div>

      <!-- Scroll cue -->
      <div class="rewind-scroll-cue relative z-10 flex flex-col items-center gap-2 pt-2 text-faint">
        <span class="text-xs">Scroll to trace the orbit</span>
        <svg viewBox="0 0 24 36" class="h-7 w-5" fill="none" aria-hidden="true">
          <rect x="4" y="2" width="16" height="24" rx="8" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.5" />
          <circle cx="12" cy="9" r="2" fill="var(--color-primary)" class="rewind-scroll-dot" />
          <path d="M8.5 30 L12 33.5 L15.5 30" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.55" />
        </svg>
      </div>
    </header>

    <!-- ═══════════════════════════════════════════════════════════════════
         STORY BODY WITH CONTINUOUS ORBITAL SPINE
         ═══════════════════════════════════════════════════════════════════ -->
    <div v-if="hasAnyPayload" ref="storyBodyRef" class="relative mt-4 sm:mt-8">
      <!-- Continuous vertical spine (md+) -->
      <div
        class="pointer-events-none absolute bottom-12 left-5 top-4 hidden w-px bg-line-soft md:block"
        aria-hidden="true"
      >
        <div
          ref="spineFillRef"
          class="h-full w-full origin-top bg-gradient-to-b from-primary via-accent to-info"
          style="transform: scaleY(0)"
        />
      </div>

      <div class="space-y-20 sm:space-y-28 md:pl-14">
        <!-- ─── PROLOGUE: OVERALL SUMMARY ──────────────────────────────── -->
        <section
          v-if="summaries.overall"
          id="chapter-prologue"
          data-chapter="prologue"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-tint p-7 sm:p-11">
            <RewindChapterMotif
              motif="prologue"
              class="absolute -bottom-8 -right-6 h-52 w-52 opacity-70 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 max-w-[62ch] space-y-4">
              <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                <IconSparkles class="size-3.5" />
                <span>Prologue</span>
              </div>
              <h2 class="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
                Your year in a single breath
              </h2>
              <p class="text-[16px] leading-[1.8] text-base-content/90 sm:text-[18px]">
                {{ summaries.overall }}
              </p>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: LISTENING & PLAYING (PULSAR) ─────────────────── -->
        <section
          v-if="payloads.pulsar"
          id="chapter-pulsar"
          data-chapter="pulsar"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="pulsar"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />

            <div class="relative z-10 space-y-7">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <IconHeadphones class="size-3.5" />
                  <span>Chapter {{ chapterIndex('pulsar') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Listening &amp; Playing
                </h2>
                <p v-if="sectionSummaries.pulsar" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.pulsar }}
                </p>
              </div>

              <!-- Big metrics -->
              <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tracking-tight tabular-nums text-base-content sm:text-4xl"
                    :data-count="payloads.pulsar.total_scrobbles ?? 0"
                  >
                    {{ formatInteger(payloads.pulsar.total_scrobbles ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Scrobbles</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="text-3xl font-extrabold tracking-tight tabular-nums text-base-content sm:text-4xl">
                    {{ formatDuration(payloads.pulsar.total_seconds ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Time spent</div>
                </div>
                <div v-if="payloads.pulsar.days_active" class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tracking-tight tabular-nums text-base-content sm:text-4xl"
                    :data-count="payloads.pulsar.days_active"
                  >
                    {{ formatInteger(payloads.pulsar.days_active) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Active days</div>
                </div>
                <div v-if="payloads.pulsar.most_active_day" class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="truncate text-lg font-extrabold tracking-tight text-base-content sm:text-xl">
                    {{ payloads.pulsar.most_active_day.name }}
                  </div>
                  <div class="mt-1 text-xs text-dim">
                    Peak day ({{ formatInteger(payloads.pulsar.most_active_day.count) }} plays)
                  </div>
                </div>
              </div>

              <!-- #1 Spotlight + Ranked List -->
              <div v-if="payloads.pulsar.top_items?.length" class="space-y-3">
                <!-- Featured #1 -->
                <div
                  v-if="topPulsarItem"
                  class="rewind-stagger flex flex-col gap-4 rounded-card bg-tint p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div class="relative shrink-0">
                    <img
                      v-if="artworkSrc(topPulsarItem.artwork_url)"
                      :src="artworkSrc(topPulsarItem.artwork_url)!"
                      :alt="topPulsarItem.name"
                      loading="lazy"
                      decoding="async"
                      referrerpolicy="no-referrer"
                      class="h-20 w-20 rounded-control bg-base-300 object-cover sm:h-24 sm:w-24"
                      @error="markArtworkBroken(topPulsarItem.artwork_url)"
                    />
                    <div
                      v-else
                      class="grid h-20 w-20 place-items-center rounded-control bg-base-300 sm:h-24 sm:w-24"
                    >
                      <IconMusic class="size-7 text-dim" />
                    </div>
                    <span class="absolute -left-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-primary font-mono text-xs font-bold text-primary-content">
                      1
                    </span>
                  </div>
                  <div class="min-w-0 flex-1 space-y-1">
                    <div class="text-xs font-semibold text-primary">Most played of {{ entry.year }}</div>
                    <div class="truncate text-lg font-extrabold text-base-content sm:text-xl">
                      {{ topPulsarItem.name }}
                    </div>
                    <div class="truncate text-sm text-dim">
                      {{ topPulsarItem.subtitle || 'Unknown creator' }}
                    </div>
                  </div>
                  <div class="shrink-0 text-left sm:text-right">
                    <div class="text-2xl font-extrabold tabular-nums text-base-content">
                      {{ formatInteger(topPulsarItem.count) }}
                    </div>
                    <div class="text-xs text-dim">plays</div>
                  </div>
                </div>

                <!-- Runners-up #2–#8 with proportional play bars -->
                <div v-if="runnerUpPulsarItems.length" class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div
                    v-for="(item, idx) in runnerUpPulsarItems"
                    :key="`${item.name}-${idx}`"
                    class="rewind-stagger relative overflow-hidden rounded-control bg-base-200/75 p-3"
                  >
                    <div
                      class="rewind-bar pointer-events-none absolute inset-y-0 left-0 origin-left bg-primary/10"
                      :style="{ width: `${Math.max(10, Math.round((item.count / maxPulsarCount) * 100))}%` }"
                    />
                    <div class="relative z-10 flex items-center gap-3">
                      <span class="w-5 text-center font-mono text-xs font-bold text-faint">{{ idx + 2 }}</span>
                      <img
                        v-if="artworkSrc(item.artwork_url)"
                        :src="artworkSrc(item.artwork_url)!"
                        :alt="item.name"
                        loading="lazy"
                        decoding="async"
                        referrerpolicy="no-referrer"
                        class="h-11 w-11 shrink-0 rounded-chip bg-base-300 object-cover"
                        @error="markArtworkBroken(item.artwork_url)"
                      />
                      <div v-else class="grid h-11 w-11 shrink-0 place-items-center rounded-chip bg-base-300">
                        <IconMusic class="size-4 text-dim" />
                      </div>
                      <div class="min-w-0 flex-1">
                        <div class="truncate text-[13.5px] font-bold text-base-content">{{ item.name }}</div>
                        <div class="truncate text-xs text-dim">{{ item.subtitle || 'Unknown creator' }}</div>
                      </div>
                      <div class="shrink-0 font-mono text-xs font-semibold tabular-nums text-dim">
                        {{ formatInteger(item.count) }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Top creators if present -->
              <div v-if="payloads.pulsar.top_creators?.length" class="space-y-2 pt-1">
                <div class="text-xs font-semibold text-dim">Creators on repeat</div>
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="(creator, idx) in payloads.pulsar.top_creators.slice(0, 6)"
                    :key="`${creator.name}-${idx}`"
                    class="rewind-stagger inline-flex items-center gap-2 rounded-chip bg-base-200 px-3 py-1.5 text-xs font-semibold text-base-content"
                  >
                    <span>{{ creator.name }}</span>
                    <span class="font-mono text-[11px] text-faint">{{ formatInteger(creator.count) }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: WRITING & POSTING (SPHERE) ───────────────────── -->
        <section
          v-if="payloads.sphere"
          id="chapter-sphere"
          data-chapter="sphere"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="sphere"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />

            <div class="relative z-10 space-y-7">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-secondary">
                  <IconPenLine class="size-3.5" />
                  <span>Chapter {{ chapterIndex('sphere') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Writing &amp; Posting
                </h2>
                <p v-if="sectionSummaries.sphere" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.sphere }}
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl"
                    :data-count="payloads.sphere.total_post_count ?? 0"
                  >
                    {{ formatInteger(payloads.sphere.total_post_count ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Posts published</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl"
                    :data-count="payloads.sphere.total_upvote_count ?? 0"
                  >
                    {{ formatInteger(payloads.sphere.total_upvote_count ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Upvotes received</div>
                </div>
                <div v-if="payloads.sphere.most_productive_day" class="col-span-2 rounded-card bg-base-200/80 p-4 sm:col-span-1 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl"
                    :data-count="payloads.sphere.most_productive_day.post_count"
                  >
                    {{ formatInteger(payloads.sphere.most_productive_day.post_count) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">
                    Busiest day · <span class="font-mono">{{ payloads.sphere.most_productive_day.date }}</span>
                  </div>
                </div>
              </div>

              <!-- Popular post highlight if present with readable text -->
              <component
                :is="popularPost.id ? NuxtLink : 'div'"
                v-if="popularPost"
                :to="popularPost.id ? `/posts/${popularPost.id}` : undefined"
                class="rewind-stagger block rounded-card bg-tint p-5 space-y-2 transition-colors"
                :class="popularPost.id ? 'hover:bg-raised-hover' : ''"
              >
                <div class="flex items-center justify-between gap-2 text-xs">
                  <span class="font-semibold text-primary">Most resonated post</span>
                  <span class="font-mono text-dim">{{ formatInteger(popularPost.upvotes) }} upvotes</span>
                </div>
                <div v-if="popularPost.title" class="text-base font-bold text-base-content">
                  {{ popularPost.title }}
                </div>
                <p v-if="popularPost.excerpt" class="line-clamp-3 text-sm leading-relaxed text-dim">
                  {{ popularPost.excerpt }}
                </p>
              </component>

              <!-- Organic weighted word cloud -->
              <div v-if="payloads.sphere.top_words?.length" class="space-y-3">
                <div class="text-xs font-semibold text-dim">Words you returned to</div>
                <div class="flex flex-wrap items-baseline gap-x-3 gap-y-2 rounded-card bg-base-200/60 p-5">
                  <span
                    v-for="word in weightedWords"
                    :key="word.word"
                    class="rewind-stagger inline-flex items-baseline gap-1 font-bold tracking-tight transition-colors hover:text-primary"
                    :style="{
                      fontSize: `${word.fontSize}rem`,
                      opacity: word.opacity,
                    }"
                  >
                    <span>{{ word.word }}</span>
                    <span class="font-mono text-[10px] font-normal text-faint">{{ word.count }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: DAILY RHYTHM (STARGATE) ──────────────────────── -->
        <section
          v-if="payloads.stargate"
          id="chapter-stargate"
          data-chapter="stargate"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="stargate"
              class="absolute -right-6 -top-6 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />

            <div class="relative z-10 space-y-7">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-accent">
                  <IconCalendarCheck class="size-3.5" />
                  <span>Chapter {{ chapterIndex('stargate') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Daily Rhythm
                </h2>
                <p v-if="sectionSummaries.stargate" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.stargate }}
                </p>
              </div>

              <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-4xl font-extrabold tracking-tight tabular-nums text-base-content"
                    :data-count="payloads.stargate.max_check_in_streak ?? 0"
                  >
                    {{ formatInteger(payloads.stargate.max_check_in_streak ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Longest check-in streak (days)</div>
                </div>

                <div v-if="payloads.stargate.latest_active_time" class="rounded-card bg-base-200/80 p-5">
                  <div class="font-mono text-3xl font-bold tracking-tight tabular-nums text-base-content">
                    {{ payloads.stargate.latest_active_time }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Latest night-owl moment</div>
                </div>

                <div
                  v-if="typeof payloads.stargate.check_in_completeness === 'number'"
                  class="flex items-center gap-4 rounded-card bg-base-200/80 p-5"
                >
                  <svg viewBox="0 0 48 48" class="h-12 w-12 shrink-0 -rotate-90" aria-hidden="true">
                    <circle cx="24" cy="24" r="19" stroke="var(--console-line-soft)" stroke-width="4" fill="none" />
                    <circle
                      cx="24"
                      cy="24"
                      r="19"
                      stroke="var(--color-accent)"
                      stroke-width="4"
                      stroke-linecap="round"
                      fill="none"
                      :stroke-dasharray="119.38"
                      :stroke-dashoffset="119.38 * (1 - clampRatio(payloads.stargate.check_in_completeness))"
                    />
                  </svg>
                  <div>
                    <div class="text-2xl font-extrabold tabular-nums">
                      {{ Math.round(clampRatio(payloads.stargate.check_in_completeness) * 100) }}%
                    </div>
                    <div class="text-xs text-dim">Year checked in</div>
                  </div>
                </div>
              </div>

              <!-- 7-day weekday rhythm strip -->
              <div v-if="payloads.stargate.most_active_weekday" class="space-y-2.5">
                <div class="text-xs font-semibold text-dim">
                  Most active on <span class="text-base-content">{{ payloads.stargate.most_active_weekday }}</span>
                </div>
                <div class="grid grid-cols-7 gap-1.5 sm:gap-2">
                  <div
                    v-for="day in WEEKDAYS"
                    :key="day.full"
                    class="rewind-stagger flex flex-col items-center justify-center rounded-control py-3 text-center transition-colors"
                    :class="
                      isMatchingWeekday(day, payloads.stargate.most_active_weekday)
                        ? 'bg-primary text-primary-content font-extrabold'
                        : 'bg-base-200/75 text-faint'
                    "
                  >
                    <span class="text-xs">{{ day.short }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: MESSAGES & CALLS (MESSAGER) ──────────────────── -->
        <section
          v-if="payloads.messager && hasMessagerActivity"
          id="chapter-messager"
          data-chapter="messager"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="messager"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />

            <div class="relative z-10 space-y-7">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <IconMessageCircle class="size-3.5" />
                  <span>Chapter {{ chapterIndex('messager') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Messages &amp; Calls
                </h2>
                <p v-if="sectionSummaries.messager" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.messager }}
                </p>
              </div>

              <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div v-if="payloads.messager.total_messages_sent" class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.messager.total_messages_sent"
                  >
                    {{ formatInteger(payloads.messager.total_messages_sent) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">
                    Messages sent
                    <span v-if="payloads.messager.active_chats">
                      across {{ formatInteger(payloads.messager.active_chats) }} {{ payloads.messager.active_chats === 1 ? 'chat' : 'chats' }}
                    </span>
                  </div>
                </div>

                <div v-if="payloads.messager.most_messaged_chat" class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.messager.most_messaged_chat.message_counts"
                  >
                    {{ formatInteger(payloads.messager.most_messaged_chat.message_counts) }}
                  </div>
                  <div class="mt-1 truncate text-xs text-dim">
                    Messages in <span class="font-semibold text-base-content">{{ chatLabel(payloads.messager.most_messaged_chat.chat) }}</span>
                  </div>
                </div>

                <div v-if="payloads.messager.most_messaged_direct_chat" class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.messager.most_messaged_direct_chat.message_counts"
                  >
                    {{ formatInteger(payloads.messager.most_messaged_direct_chat.message_counts) }}
                  </div>
                  <div class="mt-1 truncate text-xs text-dim">
                    Direct with <span class="font-semibold text-base-content">{{ chatLabel(payloads.messager.most_messaged_direct_chat.chat) }}</span>
                  </div>
                </div>

                <div v-if="payloads.messager.most_called_chat" class="rounded-card bg-base-200/80 p-5">
                  <div class="text-3xl font-extrabold tabular-nums sm:text-4xl">
                    {{ formatDuration(payloads.messager.most_called_chat.duration) }}
                  </div>
                  <div class="mt-1 truncate text-xs text-dim">
                    Longest call · <span class="font-semibold text-base-content">{{ chatLabel(payloads.messager.most_called_chat.chat) }}</span>
                  </div>
                </div>
              </div>

              <!-- Call partners with proportional duration bars -->
              <div v-if="messagerCallPartners.length" class="space-y-2.5">
                <div class="text-xs font-semibold text-dim">Voices you stayed on the line with</div>
                <div class="space-y-2">
                  <div
                    v-for="partner in messagerCallPartners.slice(0, 5)"
                    :key="partner.account_id"
                    class="rewind-stagger relative overflow-hidden rounded-control bg-base-200/75 px-4 py-3"
                  >
                    <div
                      class="rewind-bar pointer-events-none absolute inset-y-0 left-0 origin-left bg-info/15"
                      :style="{ width: `${Math.max(10, Math.round((partner.duration / maxPartnerDuration) * 100))}%` }"
                    />
                    <div class="relative z-10 flex items-center justify-between gap-3">
                      <span class="truncate text-sm font-bold text-base-content">{{ partnerLabel(partner) }}</span>
                      <span class="shrink-0 font-mono text-xs text-dim">{{ formatDuration(partner.duration) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: CONVERSATIONS WITH AI (PERSONA) ──────────────── -->
        <section
          v-if="payloads.persona"
          id="chapter-persona"
          data-chapter="persona"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="persona"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />

            <div class="relative z-10 space-y-7">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-accent">
                  <IconBot class="size-3.5" />
                  <span>Chapter {{ chapterIndex('persona') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Conversations with AI
                </h2>
                <p v-if="sectionSummaries.persona" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.persona }}
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.persona.conversations_started ?? 0"
                  >
                    {{ formatInteger(payloads.persona.conversations_started ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Conversations</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.persona.messages_sent ?? 0"
                  >
                    {{ formatInteger(payloads.persona.messages_sent ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Messages</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ formatCount(payloads.persona.input_tokens ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Tokens in</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ formatCount(payloads.persona.output_tokens ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Tokens out</div>
                </div>
              </div>

              <!-- Token balance bar -->
              <div
                v-if="(payloads.persona.input_tokens ?? 0) + (payloads.persona.output_tokens ?? 0) > 0"
                class="space-y-2"
              >
                <div class="flex items-center justify-between text-xs text-dim">
                  <span>Prompted ({{ tokenInputPct }}%)</span>
                  <span>Generated ({{ 100 - tokenInputPct }}%)</span>
                </div>
                <div class="flex h-2.5 overflow-hidden rounded-full bg-base-200">
                  <div
                    class="rewind-bar origin-left bg-primary"
                    :style="{ width: `${tokenInputPct}%` }"
                  />
                  <div
                    class="rewind-bar origin-left bg-accent"
                    :style="{ width: `${100 - tokenInputPct}%` }"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: TASKS & NOTES (IDEASK) ───────────────────────── -->
        <section
          v-if="payloads.ideask"
          id="chapter-ideask"
          data-chapter="ideask"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="ideask"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 space-y-6">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-secondary">
                  <IconSquareCheck class="size-3.5" />
                  <span>Chapter {{ chapterIndex('ideask') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Tasks &amp; Notes
                </h2>
                <p v-if="sectionSummaries.ideask" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.ideask }}
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.ideask.tasks_completed ?? 0"
                  >
                    {{ formatInteger(payloads.ideask.tasks_completed ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Completed</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.ideask.tasks_assigned ?? 0"
                  >
                    {{ formatInteger(payloads.ideask.tasks_assigned ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Assigned</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.ideask.pages_created ?? 0"
                  >
                    {{ formatInteger(payloads.ideask.pages_created ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Pages written</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.ideask.comments_written ?? 0"
                  >
                    {{ formatInteger(payloads.ideask.comments_written ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Comments</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: FILES & STORAGE (DRIVE) ──────────────────────── -->
        <section
          v-if="payloads.drive"
          id="chapter-drive"
          data-chapter="drive"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="drive"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 space-y-6">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-info">
                  <IconHardDrive class="size-3.5" />
                  <span>Chapter {{ chapterIndex('drive') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Files &amp; Storage
                </h2>
                <p v-if="sectionSummaries.drive" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.drive }}
                </p>
              </div>
              <div class="grid grid-cols-2 gap-3 sm:max-w-md">
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.drive.file_count ?? 0"
                  >
                    {{ formatInteger(payloads.drive.file_count ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Files uploaded</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-5">
                  <div class="text-3xl font-extrabold tabular-nums sm:text-4xl">
                    {{ formatBytes(payloads.drive.total_bytes ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Stored</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: WORKSPACES (VALVE) ───────────────────────────── -->
        <section
          v-if="payloads.valve"
          id="chapter-valve"
          data-chapter="valve"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="valve"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 space-y-6">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <IconLayers class="size-3.5" />
                  <span>Chapter {{ chapterIndex('valve') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Workspaces
                </h2>
                <p v-if="sectionSummaries.valve" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.valve }}
                </p>
              </div>
              <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.valve.workspaces_owned ?? 0"
                  >
                    {{ formatInteger(payloads.valve.workspaces_owned ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Created</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.valve.workspaces_joined ?? 0"
                  >
                    {{ formatInteger(payloads.valve.workspaces_joined ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Joined</div>
                </div>
                <div v-if="payloads.valve.quota_grants" class="col-span-2 rounded-card bg-base-200/80 p-5 sm:col-span-1">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ payloads.valve.quota_granted_mb }} MB
                  </div>
                  <div class="mt-1 text-xs text-dim">Storage granted</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: ENCRYPTED BLOBS (FLYWHEEL) ───────────────────── -->
        <section
          v-if="payloads.flywheel"
          id="chapter-flywheel"
          data-chapter="flywheel"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="flywheel"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 space-y-6">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-info">
                  <IconPackage class="size-3.5" />
                  <span>Chapter {{ chapterIndex('flywheel') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Encrypted Blobs
                </h2>
                <p v-if="sectionSummaries.flywheel" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.flywheel }}
                </p>
              </div>
              <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.flywheel.revisions_uploaded ?? 0"
                  >
                    {{ formatInteger(payloads.flywheel.revisions_uploaded ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Revisions</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.flywheel.blobs_updated ?? 0"
                  >
                    {{ formatInteger(payloads.flywheel.blobs_updated ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Blobs touched</div>
                </div>
                <div class="col-span-2 rounded-card bg-base-200/80 p-5 sm:col-span-1">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ formatBytes(payloads.flywheel.bytes_uploaded ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Uploaded</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: NOTIFICATIONS (METOER) ───────────────────────── -->
        <section
          v-if="payloads.metoer"
          id="chapter-metoer"
          data-chapter="metoer"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="metoer"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 space-y-6">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-warning">
                  <IconBell class="size-3.5" />
                  <span>Chapter {{ chapterIndex('metoer') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Signals &amp; Notifications
                </h2>
                <p v-if="sectionSummaries.metoer" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.metoer }}
                </p>
              </div>
              <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:max-w-lg">
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.metoer.total_count ?? 0"
                  >
                    {{ formatInteger(payloads.metoer.total_count ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Signals received</div>
                </div>
                <div v-if="payloads.metoer.top_topic" class="rounded-card bg-base-200/80 p-5">
                  <div class="truncate text-2xl font-extrabold text-base-content">
                    {{ payloads.metoer.top_topic }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Loudest topic</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: MAIL (ELECPOSTAL) ────────────────────────────── -->
        <section
          v-if="payloads.elecpostal"
          id="chapter-elecpostal"
          data-chapter="elecpostal"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="elecpostal"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 space-y-6">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-secondary">
                  <IconMail class="size-3.5" />
                  <span>Chapter {{ chapterIndex('elecpostal') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Mail
                </h2>
                <p v-if="sectionSummaries.elecpostal" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.elecpostal }}
                </p>
              </div>
              <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.elecpostal.emails_sent ?? 0"
                  >
                    {{ formatInteger(payloads.elecpostal.emails_sent ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Sent</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.elecpostal.emails_received ?? 0"
                  >
                    {{ formatInteger(payloads.elecpostal.emails_received ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Received</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.elecpostal.mailboxes_created ?? 0"
                  >
                    {{ formatInteger(payloads.elecpostal.mailboxes_created ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Mailboxes created</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ formatBytes(payloads.elecpostal.total_bytes ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Mail volume</div>
                </div>
              </div>

              <!-- Sent vs Received balance -->
              <div
                v-if="(payloads.elecpostal.emails_sent ?? 0) + (payloads.elecpostal.emails_received ?? 0) > 0"
                class="space-y-2"
              >
                <div class="flex items-center justify-between text-xs text-dim">
                  <span>Sent ({{ mailSentPct }}%)</span>
                  <span>Received ({{ 100 - mailSentPct }}%)</span>
                </div>
                <div class="flex h-2.5 overflow-hidden rounded-full bg-base-200">
                  <div class="rewind-bar origin-left bg-primary" :style="{ width: `${mailSentPct}%` }" />
                  <div class="rewind-bar origin-left bg-secondary/70" :style="{ width: `${100 - mailSentPct}%` }" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── CHAPTER: MARKETPLACE (EXPRESS) ────────────────────────── -->
        <section
          v-if="payloads.express"
          id="chapter-express"
          data-chapter="express"
          class="rewind-chapter relative"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-6 sm:p-10">
            <RewindChapterMotif
              motif="express"
              class="absolute -right-8 -top-8 h-52 w-52 opacity-65 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 space-y-6">
              <div class="max-w-[58ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <IconStore class="size-3.5" />
                  <span>Chapter {{ chapterIndex('express') }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Marketplace
                </h2>
                <p v-if="sectionSummaries.express" class="text-[15px] leading-[1.75] text-dim sm:text-base">
                  {{ sectionSummaries.express }}
                </p>
              </div>
              <div class="grid grid-cols-2 gap-3 sm:max-w-md">
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.express.reviews_written ?? 0"
                  >
                    {{ formatInteger(payloads.express.reviews_written ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Reviews written</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.express.upload_keys_created ?? 0"
                  >
                    {{ formatInteger(payloads.express.upload_keys_created ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">Upload keys created</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ─── EPILOGUE ──────────────────────────────────────────────── -->
        <footer
          id="chapter-epilogue"
          data-chapter="epilogue"
          class="rewind-chapter relative pt-4"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-raised p-7 sm:p-10">
            <RewindChapterMotif
              motif="epilogue"
              class="absolute -bottom-10 right-0 h-56 w-56 opacity-60 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 space-y-6">
              <div class="max-w-lg space-y-2">
                <div class="font-mono text-xs text-faint">Orbit complete · {{ entry.year }}</div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  That was your {{ entry.year }} across Solar
                </h2>
                <p class="text-sm leading-relaxed text-dim">
                  Every chapter above was gathered from your activity across the fleet.
                </p>
              </div>

              <div v-if="activeServiceNames.length" class="flex flex-wrap gap-1.5">
                <span
                  v-for="name in activeServiceNames"
                  :key="name"
                  class="rounded-chip bg-base-200 px-3 py-1 text-xs font-medium text-dim"
                >
                  {{ name }}
                </span>
              </div>

              <div v-if="$slots['epilogue-actions']" class="pt-2">
                <slot name="epilogue-actions" />
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>

    <!-- Empty story state -->
    <div v-else class="mx-auto mt-10 max-w-lg rounded-sheet bg-raised p-10 text-center space-y-3">
      <RewindChapterMotif motif="epilogue" class="mx-auto h-32 w-32 opacity-70" />
      <h2 class="text-lg font-bold">A quiet orbit</h2>
      <p class="text-sm text-dim">
        Nothing was recorded for {{ entry.year }} yet. Once you listen, write, or check in across Solar, regenerate this entry to watch the story fill in.
      </p>
      <div v-if="$slots['epilogue-actions']" class="pt-3">
        <slot name="epilogue-actions" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RewindEntry, RewindSummaries } from '~/types/rewind'

const props = withDefaults(
  defineProps<{
    entry: RewindEntry
    showHero?: boolean
    subtitle?: string
  }>(),
  {
    showHero: true,
    subtitle: '',
  },
)

const rootRef = ref<HTMLElement | null>(null)
const storyBodyRef = ref<HTMLElement | null>(null)
const progressBarRef = ref<HTMLElement | null>(null)
const spineFillRef = ref<HTMLElement | null>(null)
const activeChapterId = ref('cover')

const WEEKDAYS = [
  { short: 'Mon', full: 'Monday' },
  { short: 'Tue', full: 'Tuesday' },
  { short: 'Wed', full: 'Wednesday' },
  { short: 'Thu', full: 'Thursday' },
  { short: 'Fri', full: 'Friday' },
  { short: 'Sat', full: 'Saturday' },
  { short: 'Sun', full: 'Sunday' },
]

const payloads = computed(() => {
  const data = props.entry.data ?? {}
  return {
    pulsar: data.pulsar,
    sphere: data.sphere,
    stargate: data.stargate,
    metoer: data.metoer,
    messager: data.messager,
    drive: data.drive,
    valve: data.valve,
    ideask: data.ideask,
    flywheel: data.flywheel,
    persona: data.persona,
    express: data.express,
    elecpostal: data.elecpostal,
  }
})

const summaries = computed<RewindSummaries>(() => props.entry.data?.summaries ?? {})
const sectionSummaries = computed<Record<string, string>>(() => summaries.value.sections ?? {})

const messagerCallPartners = computed(() => {
  const messager = payloads.value.messager
  if (!messager) return []
  return messager.most_called_accounts?.length
    ? messager.most_called_accounts
    : (messager.most_called_chat_top_members ?? [])
})

const hasMessagerActivity = computed(() => {
  const messager = payloads.value.messager
  if (!messager) return false
  return Boolean(
    messager.total_messages_sent ||
      messager.active_chats ||
      messager.most_messaged_chat ||
      messager.most_messaged_direct_chat ||
      messager.most_called_chat ||
      messagerCallPartners.value.length,
  )
})

const hasAnyPayload = computed(
  () =>
    Boolean(summaries.value.overall || Object.keys(sectionSummaries.value).length) ||
    Object.entries(payloads.value).some(([key, value]) =>
      key === 'messager' ? hasMessagerActivity.value : Boolean(value),
    ),
)

const serviceChapters = computed(() => {
  const list: Array<{ id: string; key: string; title: string }> = []
  if (payloads.value.pulsar) list.push({ id: 'pulsar', key: 'pulsar', title: 'Listening & Playing' })
  if (payloads.value.sphere) list.push({ id: 'sphere', key: 'sphere', title: 'Writing & Posting' })
  if (payloads.value.stargate) list.push({ id: 'stargate', key: 'stargate', title: 'Daily Rhythm' })
  if (payloads.value.messager && hasMessagerActivity.value) {
    list.push({ id: 'messager', key: 'messager', title: 'Messages & Calls' })
  }
  if (payloads.value.persona) list.push({ id: 'persona', key: 'persona', title: 'Conversations with AI' })
  if (payloads.value.ideask) list.push({ id: 'ideask', key: 'ideask', title: 'Tasks & Notes' })
  if (payloads.value.drive) list.push({ id: 'drive', key: 'drive', title: 'Files & Storage' })
  if (payloads.value.valve) list.push({ id: 'valve', key: 'valve', title: 'Workspaces' })
  if (payloads.value.flywheel) list.push({ id: 'flywheel', key: 'flywheel', title: 'Encrypted Blobs' })
  if (payloads.value.metoer) list.push({ id: 'metoer', key: 'metoer', title: 'Notifications' })
  if (payloads.value.elecpostal) list.push({ id: 'elecpostal', key: 'elecpostal', title: 'Mail' })
  if (payloads.value.express) list.push({ id: 'express', key: 'express', title: 'Marketplace' })
  return list
})

const chapters = computed(() => {
  const items: Array<{ id: string; title: string }> = []
  if (props.showHero) items.push({ id: 'cover', title: `${props.entry.year}` })
  if (summaries.value.overall) items.push({ id: 'prologue', title: 'Prologue' })
  for (const ch of serviceChapters.value) {
    items.push({ id: ch.id, title: ch.title })
  }
  if (hasAnyPayload.value) items.push({ id: 'epilogue', title: 'Epilogue' })
  return items
})

const activeServiceNames = computed(() => serviceChapters.value.map((c) => c.title))

const defaultSubtitle = computed(
  () => `One full orbit across the Solar network, gathered into a single chronicle.`,
)

function chapterIndex(key: string): number {
  const idx = serviceChapters.value.findIndex((c) => c.key === key)
  return idx >= 0 ? idx + 1 : 1
}

// Pulsar helpers
const brokenArtworks = ref<Record<string, boolean>>({})

function artworkSrc(url?: string | null): string | null {
  const trimmed = url?.trim()
  if (!trimmed || brokenArtworks.value[trimmed]) return null
  return trimmed
}

function markArtworkBroken(url?: string | null) {
  const trimmed = url?.trim()
  if (!trimmed) return
  brokenArtworks.value = { ...brokenArtworks.value, [trimmed]: true }
}

const topPulsarItem = computed(() => payloads.value.pulsar?.top_items?.[0] ?? null)
const runnerUpPulsarItems = computed(() => payloads.value.pulsar?.top_items?.slice(1, 8) ?? [])
const maxPulsarCount = computed(() => {
  const items = payloads.value.pulsar?.top_items ?? []
  return Math.max(1, ...items.map((i) => i.count || 0))
})

// Sphere popular post (hide if empty after trimming/stripping markdown noise)
const NuxtLink = resolveComponent('NuxtLink')

function cleanPostExcerpt(raw?: string | null): string {
  if (!raw) return ''
  return raw
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const popularPost = computed(() => {
  const post = payloads.value.sphere?.most_popular_post
  if (!post) return null
  const title = post.title?.trim() ?? ''
  const excerpt = cleanPostExcerpt(post.description) || cleanPostExcerpt(post.content)
  if (!title && !excerpt) return null
  return {
    id: post.id,
    title,
    excerpt,
    upvotes: post.upvotes ?? 0,
  }
})

// Sphere weighted word cloud
const weightedWords = computed(() => {
  const words = payloads.value.sphere?.top_words?.slice(0, 14) ?? []
  if (!words.length) return []
  const max = Math.max(1, ...words.map((w) => w.count))
  const min = Math.min(...words.map((w) => w.count))
  const span = Math.max(1, max - min)
  return words.map((w) => {
    const ratio = (w.count - min) / span
    return {
      ...w,
      fontSize: Number((0.92 + ratio * 0.95).toFixed(2)),
      opacity: Number((0.68 + ratio * 0.32).toFixed(2)),
    }
  })
})

// Messager helpers
const maxPartnerDuration = computed(() =>
  Math.max(1, ...messagerCallPartners.value.map((p) => p.duration || 0)),
)

// Persona token ratio
const tokenInputPct = computed(() => {
  const inT = payloads.value.persona?.input_tokens ?? 0
  const outT = payloads.value.persona?.output_tokens ?? 0
  const total = inT + outT
  if (!total) return 50
  return Math.min(92, Math.max(8, Math.round((inT / total) * 100)))
})

// ElecPostal sent/received ratio
const mailSentPct = computed(() => {
  const sent = payloads.value.elecpostal?.emails_sent ?? 0
  const received = payloads.value.elecpostal?.emails_received ?? 0
  const total = sent + received
  if (!total) return 50
  return Math.min(92, Math.max(8, Math.round((sent / total) * 100)))
})

function clampRatio(val: number): number {
  const normalized = val > 1 ? val / 100 : val
  return Math.max(0, Math.min(1, normalized))
}

function isMatchingWeekday(day: { short: string; full: string }, target: string): boolean {
  const normalized = target.trim().toLowerCase()
  return normalized === day.full.toLowerCase() || normalized.startsWith(day.short.toLowerCase())
}

function chatLabel(chat?: { id: string; name?: string | null } | null): string {
  const name = chat?.name?.trim()
  if (name) return name
  return chat?.id ? `Chat ${chat.id.slice(0, 8)}` : 'Unnamed chat'
}

function partnerLabel(partner: {
  account_id: string
  username?: string | null
  nick?: string | null
}): string {
  return partner.nick?.trim() || partner.username?.trim() || `User ${partner.account_id.slice(0, 8)}`
}

function formatInteger(value: number): string {
  return new Intl.NumberFormat().format(Math.round(value))
}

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

function formatCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`
  return String(value)
}

function scrollToChapter(id: string) {
  if (!import.meta.client) return
  const el = document.getElementById(`chapter-${id}`)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// ─── GSAP Scroll Choreography ────────────────────────────────────────────────
let cleanupGsap: (() => void) | null = null

async function initAnimations() {
  if (!import.meta.client || !rootRef.value) return
  if (cleanupGsap) {
    cleanupGsap()
    cleanupGsap = null
  }

  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])
  gsap.registerPlugin(ScrollTrigger)

  const mm = gsap.matchMedia()
  const root = rootRef.value

  // Active chapter tracker (runs even with reduced motion)
  const chapterTriggers: ScrollTrigger[] = []
  root.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el) => {
    const id = el.dataset.chapter
    if (!id) return
    chapterTriggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top 48%',
        end: 'bottom 48%',
        onEnter: () => {
          activeChapterId.value = id
        },
        onEnterBack: () => {
          activeChapterId.value = id
        },
      }),
    )
  })

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const ctx = gsap.context(() => {
      // 1. Opening Act Hero Choreography
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      heroTl
        .from('.rewind-hero-orrery', {
          scale: 0.86,
          opacity: 0,
          duration: 1.15,
          ease: 'power2.out',
        })
        .from(
          '.rewind-hero-kicker',
          { y: 12, opacity: 0, duration: 0.55 },
          '-=0.8',
        )
        .from(
          '.rewind-hero-year-inner',
          { yPercent: 105, duration: 0.85, ease: 'power4.out' },
          '-=0.55',
        )
        .from(
          '.rewind-hero-sub, .rewind-hero-meta',
          { y: 14, opacity: 0, duration: 0.6, stagger: 0.1 },
          '-=0.45',
        )
        .from('.rewind-scroll-cue', { opacity: 0, y: 8, duration: 0.5 }, '-=0.25')

      // Continuous subtle orrery rotation
      gsap.to('.orrery-orbit-slow', {
        rotation: 360,
        duration: 90,
        repeat: -1,
        ease: 'none',
        svgOrigin: '280 280',
      })
      gsap.to('.orrery-orbit-rev', {
        rotation: -360,
        duration: 64,
        repeat: -1,
        ease: 'none',
        svgOrigin: '280 280',
      })
      gsap.to('.orrery-orbit-fast', {
        rotation: 360,
        duration: 42,
        repeat: -1,
        ease: 'none',
        svgOrigin: '280 280',
      })
      gsap.to('.orrery-star', {
        opacity: 0.2,
        scale: 0.82,
        duration: 2.2,
        stagger: { each: 0.35, repeat: -1, yoyo: true },
        ease: 'sine.inOut',
        transformOrigin: 'center center',
      })
      gsap.to('.rewind-scroll-dot', {
        y: 9,
        opacity: 0.25,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      // Fade out scroll cue as soon as user starts scrolling
      gsap.to('.rewind-scroll-cue', {
        opacity: 0,
        y: -10,
        scrollTrigger: {
          trigger: '.rewind-hero',
          start: 'top top',
          end: '+=180',
          scrub: true,
        },
      })

      // Gentle hero orrery parallax on scroll
      gsap.to('.rewind-hero-orrery', {
        y: 65,
        scale: 1.08,
        scrollTrigger: {
          trigger: '.rewind-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      })

      // 2. Top reading progress bar & continuous orbital spine
      if (progressBarRef.value) {
        gsap.to(progressBarRef.value, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        })
      }

      if (spineFillRef.value && storyBodyRef.value) {
        gsap.to(spineFillRef.value, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: storyBodyRef.value,
            start: 'top 65%',
            end: 'bottom 75%',
            scrub: 0.5,
          },
        })
      }

      // 3. Per-chapter scroll choreography
      root.querySelectorAll<HTMLElement>('.rewind-chapter').forEach((chapter) => {
        // Chapter reveal
        gsap.from(chapter, {
          y: 32,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: chapter,
            start: 'top 84%',
            once: true,
          },
        })

        // Bespoke SVG motif subtle parallax drift
        const motif = chapter.querySelector('.rewind-motif')
        if (motif) {
          gsap.fromTo(
            motif,
            { y: -18, rotation: -4 },
            {
              y: 26,
              rotation: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: chapter,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            },
          )
        }

        // Staggered inner elements (tracklist rows, word cloud, weekday strip)
        const staggers = chapter.querySelectorAll('.rewind-stagger')
        if (staggers.length) {
          gsap.from(staggers, {
            y: 14,
            opacity: 0,
            duration: 0.5,
            stagger: 0.045,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: chapter,
              start: 'top 76%',
              once: true,
            },
          })
        }

        // Proportion bars grow from left
        const bars = chapter.querySelectorAll('.rewind-bar')
        if (bars.length) {
          gsap.from(bars, {
            scaleX: 0,
            duration: 0.85,
            stagger: 0.06,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: chapter,
              start: 'top 74%',
              once: true,
            },
          })
        }

        // Animated integer count-ups
        chapter.querySelectorAll<HTMLElement>('.rewind-count').forEach((counterEl) => {
          const target = Number(counterEl.dataset.count ?? 0)
          if (!Number.isFinite(target) || target <= 0) return
          const state = { val: 0 }
          gsap.to(state, {
            val: target,
            duration: 1.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: chapter,
              start: 'top 80%',
              once: true,
            },
            onUpdate: () => {
              counterEl.textContent = formatInteger(state.val)
            },
          })
        })
      })
    }, root)

    return () => ctx.revert()
  })

  cleanupGsap = () => {
    chapterTriggers.forEach((t) => t.kill())
    mm.revert()
  }
}

onMounted(() => {
  initAnimations()
})

watch(
  () => `${props.entry.id}:${props.entry.year}:${props.entry.updated_at}`,
  async () => {
    await nextTick()
    initAnimations()
  },
)

onBeforeUnmount(() => {
  if (cleanupGsap) {
    cleanupGsap()
    cleanupGsap = null
  }
})
</script>

<style scoped>
.rewind-spine-node {
  position: absolute;
  left: -2.6rem;
  top: 2.25rem;
  width: 11px;
  height: 11px;
  border-radius: 9999px;
  background-color: var(--color-base-100);
  border: 2px solid var(--color-primary);
  box-shadow: 0 0 0 5px var(--color-base-100);
}
</style>
