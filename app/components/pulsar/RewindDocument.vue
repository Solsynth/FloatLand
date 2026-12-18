<template>
  <div ref="rootRef" class="rewind-story relative mx-auto w-full max-w-5xl px-page pb-24 sm:px-page-wide">
    <!-- Subtle top reading progress line -->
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
      :aria-label="t('rewind.doc.storyChaptersAria')"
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
      <div class="relative z-10">
        <slot name="hero-top" />
      </div>

      <div class="relative my-auto flex flex-col items-center justify-center py-12 text-center sm:py-16">
        <RewindOrrerySvg
          variant="hero"
          :seed="entry.year"
          class="rewind-hero-orrery absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 opacity-90 sm:h-[480px] sm:w-[480px]"
        />

        <div class="relative z-10 flex flex-col items-center">
          <div class="rewind-hero-kicker mb-3 inline-flex items-center gap-2 rounded-full bg-raised/90 px-3.5 py-1 text-xs font-semibold text-dim backdrop-blur-sm">
            <span class="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>{{ t('rewind.doc.heroKicker') }}</span>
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
              {{ t(activeServiceNames.length === 1 ? 'rewind.doc.chaptersOne' : 'rewind.doc.chaptersMany', { count: activeServiceNames.length }) }}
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
              {{ t('rewind.doc.moreCount', { count: activeServiceNames.length - 4 }) }}
            </span>
          </div>
        </div>
      </div>

      <div class="rewind-scroll-cue relative z-10 flex flex-col items-center gap-2 pt-2 text-faint">
        <span class="text-xs">{{ t('rewind.doc.scrollCue') }}</span>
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
        <!-- ─── PROLOGUE + DEFINING MOMENTS ──────────────────────────── -->
        <section
          v-if="prologueText || definingMoments.length"
          id="chapter-prologue"
          data-chapter="prologue"
          class="rewind-chapter relative space-y-5"
        >
          <span class="rewind-spine-node hidden md:block" aria-hidden="true" />
          <div class="relative overflow-hidden rounded-sheet bg-tint p-7 sm:p-11">
            <RewindChapterMotif
              motif="prologue"
              class="absolute -bottom-8 -right-6 h-52 w-52 opacity-70 sm:h-64 sm:w-64"
            />
            <div class="relative z-10 max-w-[64ch] space-y-4">
              <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                <IconSparkles class="size-3.5" />
                <span>{{ t('rewind.doc.prologue') }}</span>
              </div>
              <h2 class="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
                {{ t('rewind.doc.prologueHeading', { year: entry.year }) }}
              </h2>
              <p class="text-[16px] leading-[1.82] text-base-content/90 sm:text-[18px]">
                {{ prologueText }}
              </p>
            </div>
          </div>

          <!-- Defining Moments ribbon across all services -->
          <div v-if="definingMoments.length" class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              v-for="moment in definingMoments"
              :key="moment.id"
              type="button"
              class="rewind-stagger group rounded-card bg-raised p-4 text-left transition-colors hover:bg-raised-hover"
              @click="scrollToChapter(moment.chapterId)"
            >
              <div class="text-[11px] font-semibold text-primary">{{ moment.label }}</div>
              <div class="mt-1.5 truncate text-base font-extrabold text-base-content">
                {{ moment.value }}
              </div>
              <div class="mt-0.5 truncate text-xs text-dim">{{ moment.detail }}</div>
            </button>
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <IconHeadphones class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('pulsar') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.media') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('pulsar') }}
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
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.plays') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="text-3xl font-extrabold tracking-tight tabular-nums text-base-content sm:text-4xl">
                    {{ formatDuration(payloads.pulsar.total_seconds ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.timeSpent') }}</div>
                </div>
                <div v-if="payloads.pulsar.days_active" class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tracking-tight tabular-nums text-base-content sm:text-4xl"
                    :data-count="payloads.pulsar.days_active"
                  >
                    {{ formatInteger(payloads.pulsar.days_active) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">
                    {{ t('rewind.labels.daysActive') }}
                    <span v-if="pulsarAvgPerDay">{{ t('rewind.labels.avgPerDay', { count: pulsarAvgPerDay }) }}</span>
                  </div>
                </div>
                <div v-if="payloads.pulsar.most_active_day" class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="truncate text-lg font-extrabold tracking-tight text-base-content sm:text-xl">
                    {{ formatDateShort(payloads.pulsar.most_active_day.name) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">
                    {{ t('rewind.labels.busiestDayPlays', { count: formatInteger(payloads.pulsar.most_active_day.count) }) }}
                  </div>
                </div>
              </div>

              <!-- Domain breakdown bar (Music / Games / Video / etc.) -->
              <div v-if="pulsarDomains.length > 1" class="space-y-2.5 rounded-card bg-base-200/60 p-4 sm:p-5">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-dim">{{ t('rewind.labels.byCategory') }}</span>
                  <span class="font-mono text-faint">{{ t('rewind.doc.typesCount', { count: pulsarDomains.length }) }}</span>
                </div>
                <div class="flex h-2.5 overflow-hidden rounded-full bg-base-300/70">
                  <div
                    v-for="(dom, idx) in pulsarDomains"
                    :key="dom.key"
                    class="rewind-bar origin-left"
                    :class="SEGMENT_COLORS[idx % SEGMENT_COLORS.length]"
                    :style="{ width: `${dom.pct}%` }"
                  />
                </div>
                <div class="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                  <span v-for="(dom, idx) in pulsarDomains" :key="dom.key" class="inline-flex items-center gap-1.5 text-dim">
                    <span class="h-2 w-2 rounded-full" :class="SEGMENT_COLORS[idx % SEGMENT_COLORS.length]" />
                    <span class="font-semibold text-base-content">{{ mediaDomainLabel(dom.key) }}</span>
                    <span class="font-mono text-[11px] text-faint">{{ dom.pct }}% ({{ formatInteger(dom.count) }})</span>
                  </span>
                </div>
              </div>

              <!-- #1 Spotlight + Ranked List -->
              <div v-if="payloads.pulsar.top_items?.length" class="space-y-3">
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
                    <div class="text-xs font-semibold text-primary">{{ t('rewind.labels.mostPlayedIn', { year: entry.year }) }}</div>
                    <div class="truncate text-lg font-extrabold text-base-content sm:text-xl">
                      {{ topPulsarItem.name }}
                    </div>
                    <div class="truncate text-sm text-dim">
                      {{ topPulsarItem.subtitle || t('rewind.labels.unknownCreator') }}
                      <span v-if="topPulsarItem.seconds"> · {{ formatDuration(topPulsarItem.seconds) }}</span>
                    </div>
                  </div>
                  <div class="shrink-0 text-left sm:text-right">
                    <div class="text-2xl font-extrabold tabular-nums text-base-content">
                      {{ formatInteger(topPulsarItem.count) }}
                    </div>
                    <div class="text-xs text-dim">{{ t('rewind.labels.playsUnit') }}</div>
                  </div>
                </div>

                <!-- Runners-up #2–#8 -->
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
                        <div class="truncate text-xs text-dim">{{ item.subtitle || t('rewind.labels.unknownCreator') }}</div>
                      </div>
                      <div class="shrink-0 font-mono text-xs font-semibold tabular-nums text-dim">
                        {{ formatInteger(item.count) }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Top creators -->
              <div v-if="payloads.pulsar.top_creators?.length" class="space-y-2.5 pt-1">
                <div class="text-xs font-semibold text-dim">{{ t('rewind.labels.topCreators') }}</div>
                <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div
                    v-for="(creator, idx) in payloads.pulsar.top_creators.slice(0, 6)"
                    :key="`${creator.name}-${idx}`"
                    class="rewind-stagger flex items-center justify-between gap-2 rounded-control bg-base-200/75 px-3.5 py-2.5"
                  >
                    <div class="min-w-0">
                      <div class="truncate text-xs font-bold text-base-content">{{ creator.name }}</div>
                      <div v-if="creator.seconds" class="text-[11px] text-faint">{{ formatDuration(creator.seconds) }}</div>
                    </div>
                    <span class="shrink-0 font-mono text-xs font-semibold text-dim">{{ formatInteger(creator.count) }}×</span>
                  </div>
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-secondary">
                  <IconPenLine class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('sphere') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.posts') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('sphere') }}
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
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.postsPublished') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl"
                    :data-count="payloads.sphere.total_upvote_count ?? 0"
                  >
                    {{ formatInteger(payloads.sphere.total_upvote_count ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">
                    {{ t('rewind.labels.upvotesReceived') }}
                    <span v-if="sphereUpvotesPerPost">{{ t('rewind.labels.upvotesPerPost', { count: sphereUpvotesPerPost }) }}</span>
                  </div>
                </div>
                <div v-if="payloads.sphere.most_productive_day" class="col-span-2 rounded-card bg-base-200/80 p-4 sm:col-span-1 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl"
                    :data-count="payloads.sphere.most_productive_day.post_count"
                  >
                    {{ formatInteger(payloads.sphere.most_productive_day.post_count) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">
                    {{ t('rewind.labels.busiestDay') }} · <span class="font-mono">{{ formatDateShort(payloads.sphere.most_productive_day.date) }}</span>
                  </div>
                </div>
              </div>

              <!-- Monthly writing cadence bar chart -->
              <div v-if="sphereMonthlyPosts.length > 1" class="space-y-3 rounded-card bg-base-200/60 p-5">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-dim">{{ t('rewind.labels.postsByMonth') }}</span>
                  <span class="font-mono text-faint">{{ t('rewind.labels.busiestMonth', { month: spherePeakMonthLabel }) }}</span>
                </div>
                <div class="flex h-28 items-end gap-1.5 sm:gap-2">
                  <div
                    v-for="m in sphereMonthlyPosts"
                    :key="m.month"
                    class="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <div class="flex h-20 w-full items-end">
                      <div
                        class="rewind-bar-y w-full origin-bottom rounded-t-md transition-colors"
                        :class="m.isPeak ? 'bg-primary' : 'bg-primary/40'"
                        :style="{ height: `${Math.max(10, Math.round((m.count / sphereMaxMonthCount) * 100))}%` }"
                        :title="t('rewind.labels.monthTooltip', { month: m.shortLabel, count: m.count })"
                      />
                    </div>
                    <span class="font-mono text-[10px] text-faint">{{ m.shortLabel }}</span>
                  </div>
                </div>
              </div>

              <!-- Most loved publisher -->
              <div
                v-if="payloads.sphere.most_loved_publisher?.publisher"
                class="rewind-stagger flex flex-wrap items-center justify-between gap-3 rounded-card bg-base-200/75 px-5 py-4"
              >
                <div class="space-y-0.5">
                  <div class="text-xs font-semibold text-dim">{{ t('rewind.labels.topPublisher') }}</div>
                  <div class="text-base font-extrabold text-base-content">
                    {{ payloads.sphere.most_loved_publisher.publisher.nick || payloads.sphere.most_loved_publisher.publisher.name }}
                    <span class="font-mono text-xs font-normal text-faint">@{{ payloads.sphere.most_loved_publisher.publisher.name }}</span>
                  </div>
                </div>
                <span class="rounded-chip bg-raised px-3 py-1 font-mono text-xs text-dim">
                  {{ t('rewind.labels.upvotesCount', { count: formatInteger(payloads.sphere.most_loved_publisher.upvote_counts) }) }}
                </span>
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
                  <span class="font-semibold text-primary">{{ t('rewind.labels.topPost') }}</span>
                  <span class="font-mono text-dim">{{ t('rewind.labels.upvotesCount', { count: formatInteger(popularPost.upvotes) }) }}</span>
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
                <div class="text-xs font-semibold text-dim">{{ t('rewind.labels.wordsMostUsed') }}</div>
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="inline-flex items-center gap-2 text-xs font-semibold text-accent">
                    <IconCalendarCheck class="size-3.5" />
                    <span>{{ t('rewind.doc.chapter', { n: chapterIndex('stargate') }) }}</span>
                  </span>
                  <span
                    v-if="rhythmPersona"
                    class="rounded-full bg-base-200 px-2.5 py-0.5 text-[11px] font-semibold text-dim"
                  >
                    {{ rhythmPersona }}
                  </span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.checkins') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('stargate') }}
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
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.longestStreak') }}</div>
                </div>

                <div v-if="payloads.stargate.latest_active_time" class="rounded-card bg-base-200/80 p-5">
                  <div class="font-mono text-3xl font-bold tracking-tight tabular-nums text-base-content">
                    {{ payloads.stargate.latest_active_time }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.latestLate') }}</div>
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
                    <div class="text-xs text-dim">{{ t('rewind.labels.ofYearCheckedIn') }}</div>
                  </div>
                </div>
              </div>

              <div
                v-if="payloads.stargate.most_active_day"
                class="rewind-stagger flex items-center justify-between gap-3 rounded-card bg-base-200/60 px-5 py-3.5 text-sm"
              >
                <span class="text-dim">{{ t('rewind.labels.busiestDay') }}</span>
                <span class="font-mono font-bold text-base-content">{{ formatDateShort(payloads.stargate.most_active_day) }}</span>
              </div>

              <!-- 7-day weekday rhythm strip -->
              <div v-if="payloads.stargate.most_active_weekday" class="space-y-2.5">
                <div class="text-xs font-semibold text-dim">
                  {{ t('rewind.labels.weekdayPeak', { day: weekdayLabel(payloads.stargate.most_active_weekday) }) }}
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
                    <span class="text-xs">{{ t(`rewind.doc.weekdaysShort.${day.key}`) }}</span>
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <IconMessageCircle class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('messager') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.messages') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('messager') }}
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
                    {{ t('rewind.labels.messagesSent') }}
                    <span v-if="payloads.messager.active_chats">
                      {{ t(payloads.messager.active_chats === 1 ? 'rewind.labels.acrossChatOne' : 'rewind.labels.acrossChatMany', { count: formatInteger(payloads.messager.active_chats) }) }}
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
                    {{ t('rewind.labels.mostMessagesIn') }} <span class="font-semibold text-base-content">{{ chatLabel(payloads.messager.most_messaged_chat.chat) }}</span>
                  </div>
                </div>

                <div v-if="payloads.messager.most_called_chat" class="rounded-card bg-base-200/80 p-5">
                  <div class="text-3xl font-extrabold tabular-nums sm:text-4xl">
                    {{ formatDuration(payloads.messager.most_called_chat.duration) }}
                  </div>
                  <div class="mt-1 truncate text-xs text-dim">
                    {{ t('rewind.labels.longestCall') }} · <span class="font-semibold text-base-content">{{ chatLabel(payloads.messager.most_called_chat.chat) }}</span>
                  </div>
                </div>

                <div v-else-if="payloads.messager.busiest_day" class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.messager.busiest_day.count"
                  >
                    {{ formatInteger(payloads.messager.busiest_day.count) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">
                    {{ t('rewind.labels.busiestChatDay') }} · <span class="font-mono">{{ formatDateShort(payloads.messager.busiest_day.date) }}</span>
                  </div>
                </div>
              </div>

              <!-- Top conversations list -->
              <div v-if="payloads.messager.top_chats?.length" class="space-y-2.5">
                <div class="text-xs font-semibold text-dim">{{ t('rewind.labels.topChats') }}</div>
                <div class="space-y-2">
                  <div
                    v-for="(room, idx) in payloads.messager.top_chats.slice(0, 5)"
                    :key="`${room.chat.id}-${idx}`"
                    class="rewind-stagger relative overflow-hidden rounded-control bg-base-200/75 px-4 py-3"
                  >
                    <div
                      class="rewind-bar pointer-events-none absolute inset-y-0 left-0 origin-left bg-primary/12"
                      :style="{ width: `${Math.max(10, Math.round((room.message_counts / maxChatMessages) * 100))}%` }"
                    />
                    <div class="relative z-10 flex items-center justify-between gap-3">
                      <div class="flex min-w-0 items-center gap-2.5">
                        <span class="w-4 font-mono text-xs text-faint">{{ idx + 1 }}</span>
                        <span class="truncate text-sm font-bold text-base-content">{{ chatLabel(room.chat) }}</span>
                        <span class="shrink-0 rounded-chip bg-raised px-2 py-0.5 text-[10px] text-dim">
                          {{ room.is_direct ? t('rewind.labels.direct') : t('rewind.labels.group') }}
                        </span>
                      </div>
                      <span class="shrink-0 font-mono text-xs text-dim">{{ t('rewind.labels.messageCount', { count: formatInteger(room.message_counts) }) }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Chat word cloud -->
              <div v-if="weightedChatWords.length" class="space-y-3">
                <div class="text-xs font-semibold text-dim">Words that filled your chats</div>
                <div class="flex flex-wrap items-baseline gap-x-3 gap-y-2 rounded-card bg-base-200/60 p-5">
                  <span
                    v-for="word in weightedChatWords"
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

              <!-- Call partners with proportional duration bars -->
              <div v-if="messagerCallPartners.length" class="space-y-2.5">
                <div class="text-xs font-semibold text-dim">{{ t('rewind.labels.longestCalls') }}</div>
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-accent">
                  <IconBot class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('persona') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.assistant') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('persona') }}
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
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.conversations') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.persona.messages_sent ?? 0"
                  >
                    {{ formatInteger(payloads.persona.messages_sent ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">
                    {{ t('rewind.labels.messages') }}
                    <span v-if="personaAvgMessages">{{ t('rewind.labels.perThread', { count: personaAvgMessages }) }}</span>
                  </div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ formatCount(payloads.persona.input_tokens ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.fromYou') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ formatCount(payloads.persona.output_tokens ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.fromAi') }}</div>
                </div>
              </div>

              <div
                v-if="(payloads.persona.input_tokens ?? 0) + (payloads.persona.output_tokens ?? 0) > 0"
                class="space-y-3 rounded-card bg-base-200/60 p-5"
              >
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-dim">
                  <span>{{ t('rewind.labels.aiSplit', { you: tokenInputPct, ai: 100 - tokenInputPct }) }}</span>
                  <span class="font-mono text-faint">{{ t('rewind.labels.wordsTotal', { words: personaEstimatedWords }) }}</span>
                </div>
                <div class="flex h-2.5 overflow-hidden rounded-full bg-base-300/70">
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-secondary">
                  <IconSquareCheck class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('ideask') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.tasks') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('ideask') }}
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
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.tasksCompleted') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.ideask.tasks_assigned ?? 0"
                  >
                    {{ formatInteger(payloads.ideask.tasks_assigned ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.tasksAssigned') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.ideask.pages_created ?? 0"
                  >
                    {{ formatInteger(payloads.ideask.pages_created ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.pagesWritten') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.ideask.comments_written ?? 0"
                  >
                    {{ formatInteger(payloads.ideask.comments_written ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.comments') }}</div>
                </div>
              </div>

              <!-- Task completion gauge -->
              <div v-if="(payloads.ideask.tasks_assigned ?? 0) > 0" class="space-y-2 rounded-card bg-base-200/60 p-5">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-dim">{{ t('rewind.labels.completionRate') }}</span>
                  <span class="font-mono font-bold text-base-content">{{ ideaskCompletionPct }}%</span>
                </div>
                <div class="h-2.5 overflow-hidden rounded-full bg-base-300/70">
                  <div
                    class="rewind-bar h-full origin-left rounded-full bg-success"
                    :style="{ width: `${Math.min(100, ideaskCompletionPct)}%` }"
                  />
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-info">
                  <IconHardDrive class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('drive') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.files') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('drive') }}
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.drive.file_count ?? 0"
                  >
                    {{ formatInteger(payloads.drive.file_count ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.files') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-5">
                  <div class="text-3xl font-extrabold tabular-nums sm:text-4xl">
                    {{ formatBytes(payloads.drive.total_bytes ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.totalStored') }}</div>
                </div>
                <div v-if="driveAvgFileSize" class="col-span-2 rounded-card bg-base-200/80 p-5 sm:col-span-1">
                  <div class="text-3xl font-extrabold tabular-nums sm:text-4xl">
                    {{ driveAvgFileSize }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.averageSize') }}</div>
                </div>
              </div>

              <!-- File type breakdown -->
              <div v-if="driveCategories.length" class="space-y-2.5 rounded-card bg-base-200/60 p-5">
                <div class="text-xs font-semibold text-dim">{{ t('rewind.labels.byFileType') }}</div>
                <div class="flex h-2.5 overflow-hidden rounded-full bg-base-300/70">
                  <div
                    v-for="(cat, idx) in driveCategories"
                    :key="cat.category"
                    class="rewind-bar origin-left"
                    :class="SEGMENT_COLORS[idx % SEGMENT_COLORS.length]"
                    :style="{ width: `${cat.pct}%` }"
                  />
                </div>
                <div class="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                  <span v-for="(cat, idx) in driveCategories" :key="cat.category" class="inline-flex items-center gap-1.5 text-dim">
                    <span class="h-2 w-2 rounded-full" :class="SEGMENT_COLORS[idx % SEGMENT_COLORS.length]" />
                    <span class="font-semibold text-base-content">{{ fileTypeLabel(cat.category) }}</span>
                    <span class="font-mono text-[11px] text-faint">{{ formatInteger(cat.count) }} · {{ formatBytes(cat.bytes) }}</span>
                  </span>
                </div>
              </div>

              <!-- Largest file spotlight -->
              <div
                v-if="payloads.drive.largest_file?.name"
                class="rewind-stagger flex flex-wrap items-center justify-between gap-3 rounded-card bg-tint px-5 py-4"
              >
                <div class="min-w-0 space-y-0.5">
                  <div class="text-xs font-semibold text-primary">{{ t('rewind.labels.largestFileIn', { year: entry.year }) }}</div>
                  <div class="truncate text-sm font-bold text-base-content">{{ payloads.drive.largest_file.name }}</div>
                </div>
                <span class="shrink-0 font-mono text-sm font-bold text-base-content">
                  {{ formatBytes(payloads.drive.largest_file.size) }}
                </span>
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <IconLayers class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('valve') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.workspaces') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('valve') }}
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
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.workspacesCreated') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.valve.workspaces_joined ?? 0"
                  >
                    {{ formatInteger(payloads.valve.workspaces_joined ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.workspacesJoined') }}</div>
                </div>
                <div v-if="payloads.valve.quota_grants" class="col-span-2 rounded-card bg-base-200/80 p-5 sm:col-span-1">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ formatBytes((payloads.valve.quota_granted_mb ?? 0) * 1024 * 1024) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.storageIncluded') }}</div>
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-info">
                  <IconPackage class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('flywheel') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.backup') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('flywheel') }}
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
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.versionsSaved') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.flywheel.blobs_updated ?? 0"
                  >
                    {{ formatInteger(payloads.flywheel.blobs_updated ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.vaultsUpdated') }}</div>
                </div>
                <div class="col-span-2 rounded-card bg-base-200/80 p-5 sm:col-span-1">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ formatBytes(payloads.flywheel.bytes_uploaded ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.dataSynced') }}</div>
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-warning">
                  <IconBell class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('metoer') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.notifications') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('metoer') }}
                </p>
              </div>

              <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.metoer.total_count ?? 0"
                  >
                    {{ formatInteger(payloads.metoer.total_count ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.notificationsReceived') }}</div>
                </div>
                <div v-if="payloads.metoer.top_topic" class="rounded-card bg-base-200/80 p-5">
                  <div class="truncate text-2xl font-extrabold text-base-content">
                    {{ payloads.metoer.top_topic }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.topTopic') }}</div>
                </div>
                <div v-if="(payloads.metoer.total_count ?? 0) > 0" class="rounded-card bg-base-200/80 p-5">
                  <div class="text-3xl font-extrabold tabular-nums sm:text-4xl">
                    {{ metoerReadPct }}%
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.readRate') }}</div>
                </div>
              </div>

              <!-- Top notification topics breakdown -->
              <div v-if="payloads.metoer.top_topics?.length" class="space-y-2.5">
                <div class="text-xs font-semibold text-dim">{{ t('rewind.labels.topTopics') }}</div>
                <div class="space-y-2">
                  <div
                    v-for="item in payloads.metoer.top_topics.slice(0, 5)"
                    :key="item.topic"
                    class="rewind-stagger relative overflow-hidden rounded-control bg-base-200/75 px-4 py-2.5"
                  >
                    <div
                      class="rewind-bar pointer-events-none absolute inset-y-0 left-0 origin-left bg-warning/15"
                      :style="{ width: `${Math.max(10, Math.round((item.count / maxMetoerTopicCount) * 100))}%` }"
                    />
                    <div class="relative z-10 flex items-center justify-between gap-3">
                      <span class="truncate text-xs font-bold text-base-content">{{ item.topic }}</span>
                      <span class="shrink-0 font-mono text-xs text-dim">{{ formatInteger(item.count) }}</span>
                    </div>
                  </div>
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-secondary">
                  <IconMail class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('elecpostal') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.mail') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('elecpostal') }}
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
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.mailSent') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.elecpostal.emails_received ?? 0"
                  >
                    {{ formatInteger(payloads.elecpostal.emails_received ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.mailReceived') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums"
                    :data-count="payloads.elecpostal.mailboxes_created ?? 0"
                  >
                    {{ formatInteger(payloads.elecpostal.mailboxes_created ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.mailboxesCreated') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-4 sm:p-5">
                  <div class="text-3xl font-extrabold tabular-nums">
                    {{ formatBytes(payloads.elecpostal.total_bytes ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.mailVolume') }}</div>
                </div>
              </div>

              <div
                v-if="(payloads.elecpostal.emails_sent ?? 0) + (payloads.elecpostal.emails_received ?? 0) > 0"
                class="space-y-2 rounded-card bg-base-200/60 p-5"
              >
                <div class="flex items-center justify-between text-xs text-dim">
                  <span>{{ t('rewind.labels.mailSentPct', { pct: mailSentPct }) }}</span>
                  <span>{{ t('rewind.labels.mailReceivedPct', { pct: 100 - mailSentPct }) }}</span>
                </div>
                <div class="flex h-2.5 overflow-hidden rounded-full bg-base-300/70">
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
              <div class="max-w-[60ch] space-y-2.5">
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <IconStore class="size-3.5" />
                  <span>{{ t('rewind.doc.chapter', { n: chapterIndex('express') }) }}</span>
                </div>
                <h2 class="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {{ t('rewind.doc.chapterTitles.marketplace') }}
                </h2>
                <p class="text-[15px] leading-[1.78] text-dim sm:text-base">
                  {{ chapterStory('express') }}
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
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.reviewsWritten') }}</div>
                </div>
                <div class="rounded-card bg-base-200/80 p-5">
                  <div
                    class="rewind-count text-3xl font-extrabold tabular-nums sm:text-4xl"
                    :data-count="payloads.express.upload_keys_created ?? 0"
                  >
                    {{ formatInteger(payloads.express.upload_keys_created ?? 0) }}
                  </div>
                  <div class="mt-1 text-xs text-dim">{{ t('rewind.labels.publishingKeys') }}</div>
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
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div class="max-w-lg space-y-2">
                  <div class="font-mono text-xs text-faint">{{ t('rewind.doc.epilogueKicker', { year: entry.year }) }}</div>
                  <h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">
                    {{ t('rewind.doc.epilogueTitle', { year: entry.year }) }}
                  </h2>
                  <p class="text-sm leading-relaxed text-dim">
                    {{ activeServiceNames.length === 1 ? t('rewind.doc.epilogueDescOne') : t('rewind.doc.epilogueDescMany', { count: activeServiceNames.length }) }}
                  </p>
                </div>
                <button
                  type="button"
                  class="btn btn-sm btn-ghost gap-1.5"
                  @click="scrollToChapter('cover')"
                >
                  <IconArrowUp class="size-3.5" />
                  <span>{{ t('rewind.doc.backToTop') }}</span>
                </button>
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
    <div v-else class="mx-auto mt-10 max-w-lg rounded-sheet bg-raised p-10 space-y-3 text-center">
      <RewindChapterMotif motif="epilogue" class="mx-auto h-32 w-32 opacity-70" />
      <h2 class="text-lg font-bold">{{ t('rewind.doc.emptyTitle') }}</h2>
      <p class="text-sm text-dim">
        {{ t('rewind.doc.emptyDesc', { year: entry.year }) }}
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

const { t, te, locale } = useI18n()

const rootRef = ref<HTMLElement | null>(null)
const storyBodyRef = ref<HTMLElement | null>(null)
const progressBarRef = ref<HTMLElement | null>(null)
const spineFillRef = ref<HTMLElement | null>(null)
const activeChapterId = ref('cover')

const WEEKDAYS = [
  { key: 'mon', short: 'Mon', full: 'Monday' },
  { key: 'tue', short: 'Tue', full: 'Tuesday' },
  { key: 'wed', short: 'Wed', full: 'Wednesday' },
  { key: 'thu', short: 'Thu', full: 'Thursday' },
  { key: 'fri', short: 'Fri', full: 'Friday' },
  { key: 'sat', short: 'Sat', full: 'Saturday' },
  { key: 'sun', short: 'Sun', full: 'Sunday' },
]

const SEGMENT_COLORS = [
  'bg-primary',
  'bg-accent',
  'bg-info',
  'bg-warning',
  'bg-success',
  'bg-secondary',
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
      messager.top_chats?.length ||
      messager.top_words?.length ||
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
  if (payloads.value.pulsar) list.push({ id: 'pulsar', key: 'pulsar', title: t('rewind.doc.chapterTitles.media') })
  if (payloads.value.sphere) list.push({ id: 'sphere', key: 'sphere', title: t('rewind.doc.chapterTitles.posts') })
  if (payloads.value.stargate) list.push({ id: 'stargate', key: 'stargate', title: t('rewind.doc.chapterTitles.checkins') })
  if (payloads.value.messager && hasMessagerActivity.value) {
    list.push({ id: 'messager', key: 'messager', title: t('rewind.doc.chapterTitles.messages') })
  }
  if (payloads.value.persona) list.push({ id: 'persona', key: 'persona', title: t('rewind.doc.chapterTitles.assistant') })
  if (payloads.value.ideask) list.push({ id: 'ideask', key: 'ideask', title: t('rewind.doc.chapterTitles.tasks') })
  if (payloads.value.drive) list.push({ id: 'drive', key: 'drive', title: t('rewind.doc.chapterTitles.files') })
  if (payloads.value.valve) list.push({ id: 'valve', key: 'valve', title: t('rewind.doc.chapterTitles.workspaces') })
  if (payloads.value.flywheel) list.push({ id: 'flywheel', key: 'flywheel', title: t('rewind.doc.chapterTitles.backup') })
  if (payloads.value.metoer) list.push({ id: 'metoer', key: 'metoer', title: t('rewind.doc.chapterTitles.notifications') })
  if (payloads.value.elecpostal) list.push({ id: 'elecpostal', key: 'elecpostal', title: t('rewind.doc.chapterTitles.mail') })
  if (payloads.value.express) list.push({ id: 'express', key: 'express', title: t('rewind.doc.chapterTitles.marketplace') })
  return list
})

const chapters = computed(() => {
  const items: Array<{ id: string; title: string }> = []
  if (props.showHero) items.push({ id: 'cover', title: `${props.entry.year}` })
  if (prologueText.value || definingMoments.value.length) items.push({ id: 'prologue', title: t('rewind.doc.prologue') })
  for (const ch of serviceChapters.value) {
    items.push({ id: ch.id, title: ch.title })
  }
  if (hasAnyPayload.value) items.push({ id: 'epilogue', title: t('rewind.doc.epilogue') })
  return items
})

const activeServiceNames = computed(() => serviceChapters.value.map((c) => c.title))

const defaultSubtitle = computed(() => t('rewind.doc.defaultSubtitle'))

function chapterIndex(key: string): number {
  const idx = serviceChapters.value.findIndex((c) => c.key === key)
  return idx >= 0 ? idx + 1 : 1
}

// ─── Editorial Prologue & Per-Chapter Story Generator ───────────────────────
const prologueText = computed(() => {
  if (summaries.value.overall?.trim()) return summaries.value.overall.trim()
  if (!serviceChapters.value.length) return ''
  const parts: string[] = []
  const p = payloads.value
  if (p.pulsar?.total_scrobbles) {
    parts.push(t('rewind.doc.prologueParts.plays', {
      count: formatInteger(p.pulsar.total_scrobbles),
      duration: formatDuration(p.pulsar.total_seconds ?? 0),
    }))
  }
  if (p.sphere?.total_post_count) {
    parts.push(t('rewind.doc.prologueParts.posts', { count: formatInteger(p.sphere.total_post_count) }))
  }
  if (p.messager?.total_messages_sent) {
    parts.push(t('rewind.doc.prologueParts.messages', { count: formatInteger(p.messager.total_messages_sent) }))
  }
  if (p.stargate?.max_check_in_streak) {
    parts.push(t('rewind.doc.prologueParts.streak', { count: formatInteger(p.stargate.max_check_in_streak) }))
  }
  if (p.persona?.conversations_started) {
    parts.push(t('rewind.doc.prologueParts.ai', { count: formatInteger(p.persona.conversations_started) }))
  }
  if (!parts.length) {
    return t('rewind.doc.prologueLineNoParts', {
      year: props.entry.year,
      count: serviceChapters.value.length,
    })
  }
  return t('rewind.doc.prologueLine', {
    year: props.entry.year,
    parts: listJoin(parts),
    count: serviceChapters.value.length,
  })
})

const definingMoments = computed(() => {
  const list: Array<{ id: string; chapterId: string; label: string; value: string; detail: string }> = []
  const p = payloads.value
  if (p.pulsar?.top_items?.[0]) {
    const top = p.pulsar.top_items[0]
    list.push({
      id: 'top-track',
      chapterId: 'pulsar',
      label: t('rewind.doc.defining.mostPlayed'),
      value: top.name,
      detail: `${t('rewind.doc.defining.playsDetail', { count: formatInteger(top.count) })}${top.subtitle ? ` · ${top.subtitle}` : ''}`,
    })
  }
  if (p.stargate?.max_check_in_streak) {
    list.push({
      id: 'streak',
      chapterId: 'stargate',
      label: t('rewind.doc.defining.bestStreak'),
      value: t('rewind.doc.defining.streakDays', { count: formatInteger(p.stargate.max_check_in_streak) }),
      detail: p.stargate.most_active_weekday
        ? t('rewind.doc.defining.mostActiveOn', { day: weekdayLabel(p.stargate.most_active_weekday) })
        : t('rewind.doc.defining.dailyCheckins'),
    })
  }
  if (p.messager?.most_messaged_chat) {
    list.push({
      id: 'top-chat',
      chapterId: 'messager',
      label: t('rewind.doc.defining.topChat'),
      value: chatLabel(p.messager.most_messaged_chat.chat),
      detail: t('rewind.doc.defining.messagesDetail', { count: formatInteger(p.messager.most_messaged_chat.message_counts) }),
    })
  }
  if (p.sphere?.total_post_count) {
    list.push({
      id: 'posts',
      chapterId: 'sphere',
      label: t('rewind.doc.defining.postsShared'),
      value: t('rewind.doc.defining.postsDetail', { count: formatInteger(p.sphere.total_post_count) }),
      detail: t('rewind.doc.defining.upvotesDetail', { count: formatInteger(p.sphere.total_upvote_count ?? 0) }),
    })
  }
  if (list.length < 4 && p.drive?.file_count) {
    list.push({
      id: 'drive',
      chapterId: 'drive',
      label: t('rewind.doc.defining.filesStored'),
      value: formatBytes(p.drive.total_bytes ?? 0),
      detail: t('rewind.doc.defining.filesDetail', { count: formatInteger(p.drive.file_count) }),
    })
  }
  return list.slice(0, 4)
})

function chapterStory(key: string): string {
  const aiSummary = sectionSummaries.value[key]?.trim()
  if (aiSummary) return aiSummary

  const p = payloads.value
  switch (key) {
    case 'pulsar': {
      const m = p.pulsar
      if (!m) return ''
      const top = m.top_items?.[0]
      return t('rewind.doc.stories.pulsar', {
        duration: formatDuration(m.total_seconds ?? 0),
        days: m.days_active ? t('rewind.doc.stories.pulsarDays', { count: formatInteger(m.days_active) }) : '',
        count: formatInteger(m.total_scrobbles ?? 0),
        top: top
          ? t('rewind.doc.stories.pulsarTop', { name: top.name, count: formatInteger(top.count) })
          : '',
      })
    }
    case 'sphere': {
      const s = p.sphere
      if (!s) return ''
      return t('rewind.doc.stories.posts', {
        posts: formatInteger(s.total_post_count ?? 0),
        upvotes: formatInteger(s.total_upvote_count ?? 0),
        day: s.most_productive_day
          ? t('rewind.doc.stories.postsDay', {
              date: formatDateShort(s.most_productive_day.date),
              count: formatInteger(s.most_productive_day.post_count),
            })
          : '',
      })
    }
    case 'stargate': {
      const st = p.stargate
      if (!st) return ''
      const clauses: string[] = []
      if (st.max_check_in_streak) {
        clauses.push(t('rewind.doc.stories.checkinsStreak', { count: formatInteger(st.max_check_in_streak) }))
      }
      if (st.most_active_weekday) {
        clauses.push(t('rewind.doc.stories.checkinsWeekday', { day: weekdayLabel(st.most_active_weekday) }))
      }
      if (st.latest_active_time) {
        clauses.push(t('rewind.doc.stories.checkinsLate', { time: st.latest_active_time }))
      }
      return clauses.length
        ? t('rewind.doc.stories.checkins', { clauses: listJoin(clauses) })
        : t('rewind.doc.stories.checkinsQuiet')
    }
    case 'messager': {
      const ms = p.messager
      if (!ms) return ''
      const clauses: string[] = []
      if (ms.total_messages_sent) {
        const sentKey = ms.active_chats
          ? ms.active_chats === 1
            ? 'rewind.doc.stories.messagesSentOne'
            : 'rewind.doc.stories.messagesSentMany'
          : 'rewind.doc.stories.messagesSentSingle'
        clauses.push(t(sentKey, {
          count: formatInteger(ms.total_messages_sent),
          chats: formatInteger(ms.active_chats ?? 0),
        }))
      }
      if (ms.most_messaged_chat) {
        clauses.push(t('rewind.doc.stories.messagesTopChat', {
          chat: chatLabel(ms.most_messaged_chat.chat),
          count: formatInteger(ms.most_messaged_chat.message_counts),
        }))
      }
      if (ms.most_called_chat) {
        clauses.push(t('rewind.doc.stories.messagesLongestCall', {
          chat: chatLabel(ms.most_called_chat.chat),
          duration: formatDuration(ms.most_called_chat.duration),
        }))
      }
      return clauses.length
        ? t('rewind.doc.stories.messages', { clauses: listJoin(clauses) })
        : t('rewind.doc.stories.messagesQuiet')
    }
    case 'persona': {
      const ai = p.persona
      if (!ai) return ''
      return t('rewind.doc.stories.assistant', {
        conversations: formatInteger(ai.conversations_started ?? 0),
        messages: formatInteger(ai.messages_sent ?? 0),
        words: personaEstimatedWords.value,
      })
    }
    case 'ideask': {
      const id = p.ideask
      if (!id) return ''
      return t('rewind.doc.stories.tasks', {
        completed: formatInteger(id.tasks_completed ?? 0),
        pages: formatInteger(id.pages_created ?? 0),
        comments: formatInteger(id.comments_written ?? 0),
      })
    }
    case 'drive': {
      const d = p.drive
      if (!d) return ''
      return t('rewind.doc.stories.files', {
        files: formatInteger(d.file_count ?? 0),
        bytes: formatBytes(d.total_bytes ?? 0),
        avg: driveAvgFileSize.value
          ? t('rewind.doc.stories.filesAvg', { size: driveAvgFileSize.value })
          : '',
        largest: d.largest_file?.name
          ? t('rewind.doc.stories.filesLargest', {
              name: d.largest_file.name,
              size: formatBytes(d.largest_file.size),
            })
          : '',
      })
    }
    case 'valve': {
      const v = p.valve
      if (!v) return ''
      return t('rewind.doc.stories.workspaces', {
        owned: formatInteger(v.workspaces_owned ?? 0),
        joined: formatInteger(v.workspaces_joined ?? 0),
      })
    }
    case 'flywheel': {
      const f = p.flywheel
      if (!f) return ''
      return t('rewind.doc.stories.backup', {
        revisions: formatInteger(f.revisions_uploaded ?? 0),
        vaults: formatInteger(f.blobs_updated ?? 0),
        bytes: formatBytes(f.bytes_uploaded ?? 0),
      })
    }
    case 'metoer': {
      const mt = p.metoer
      if (!mt) return ''
      return t('rewind.doc.stories.notifications', {
        count: formatInteger(mt.total_count ?? 0),
        topic: mt.top_topic
          ? t('rewind.doc.stories.notificationsTopic', { topic: mt.top_topic })
          : '',
        pct: metoerReadPct.value,
      })
    }
    case 'elecpostal': {
      const em = p.elecpostal
      if (!em) return ''
      return t('rewind.doc.stories.mail', {
        sent: formatInteger(em.emails_sent ?? 0),
        received: formatInteger(em.emails_received ?? 0),
        bytes: formatBytes(em.total_bytes ?? 0),
      })
    }
    case 'express': {
      const ex = p.express
      if (!ex) return ''
      return t('rewind.doc.stories.marketplace', {
        reviews: formatInteger(ex.reviews_written ?? 0),
        keys: formatInteger(ex.upload_keys_created ?? 0),
      })
    }
    default:
      return ''
  }
}

// ─── Pulsar Helpers ─────────────────────────────────────────────────────────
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

const pulsarAvgPerDay = computed(() => {
  const total = payloads.value.pulsar?.total_scrobbles ?? 0
  const days = payloads.value.pulsar?.days_active ?? 0
  if (!total || !days) return null
  return Math.max(1, Math.round(total / days))
})

const pulsarDomains = computed(() => {
  const breakdown = payloads.value.pulsar?.domain_breakdown
  if (!breakdown) return []
  const entries = Object.entries(breakdown)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
  const total = entries.reduce((sum, [, count]) => sum + count, 0)
  if (!total) return []
  return entries.map(([key, count]) => ({
    key,
    count,
    pct: Math.max(4, Math.round((count / total) * 100)),
  }))
})

// ─── Sphere Helpers ─────────────────────────────────────────────────────────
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

const sphereUpvotesPerPost = computed(() => {
  const posts = payloads.value.sphere?.total_post_count ?? 0
  const upvotes = payloads.value.sphere?.total_upvote_count ?? 0
  if (!posts || !upvotes) return null
  return (upvotes / posts).toFixed(1)
})

const sphereMonthlyPosts = computed(() => {
  const raw = payloads.value.sphere?.monthly_posts ?? []
  if (!raw.length) return []
  const max = Math.max(1, ...raw.map((m) => m.count))
  return raw.map((m) => {
    const [, mm] = m.month.split('-')
    const idx = Number(mm) - 1
    const shortLabel = monthShortLabel(idx, m.month)
    return {
      ...m,
      shortLabel,
      label: m.month,
      isPeak: m.count === max,
    }
  })
})

const sphereMaxMonthCount = computed(() =>
  Math.max(1, ...sphereMonthlyPosts.value.map((m) => m.count)),
)

const spherePeakMonthLabel = computed(() => {
  const peak = sphereMonthlyPosts.value.find((m) => m.isPeak)
  return peak ? `${peak.shortLabel} (${formatInteger(peak.count)})` : ''
})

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

// ─── Stargate Helpers ───────────────────────────────────────────────────────
const rhythmPersona = computed(() => {
  const st = payloads.value.stargate
  if (!st) return ''
  const time = st.latest_active_time?.trim()
  if (time) {
    const hour = Number(time.split(':')[0])
    if (Number.isFinite(hour) && hour >= 0 && hour < 5) return t('rewind.doc.rhythm.upLate')
    if (Number.isFinite(hour) && hour >= 22) return t('rewind.doc.rhythm.nightOwl')
  }
  const streak = st.max_check_in_streak ?? 0
  if (streak >= 10) return t('rewind.doc.rhythm.streak', { count: formatInteger(streak) })
  return ''
})

// ─── Messager Helpers ───────────────────────────────────────────────────────
const maxPartnerDuration = computed(() =>
  Math.max(1, ...messagerCallPartners.value.map((p) => p.duration || 0)),
)

const maxChatMessages = computed(() =>
  Math.max(1, ...(payloads.value.messager?.top_chats ?? []).map((c) => c.message_counts || 0)),
)

const weightedChatWords = computed(() => {
  const words = payloads.value.messager?.top_words?.slice(0, 18) ?? []
  if (!words.length) return []
  const max = Math.max(1, ...words.map((w) => w.count))
  const min = Math.min(...words.map((w) => w.count))
  const span = Math.max(1, max - min)
  return words.map((w) => {
    const ratio = (w.count - min) / span
    return {
      ...w,
      fontSize: Number((0.9 + ratio * 0.95).toFixed(2)),
      opacity: Number((0.68 + ratio * 0.32).toFixed(2)),
    }
  })
})

// ─── Persona Helpers ────────────────────────────────────────────────────────
const tokenInputPct = computed(() => {
  const inT = payloads.value.persona?.input_tokens ?? 0
  const outT = payloads.value.persona?.output_tokens ?? 0
  const total = inT + outT
  if (!total) return 50
  return Math.min(92, Math.max(8, Math.round((inT / total) * 100)))
})

const personaAvgMessages = computed(() => {
  const convs = payloads.value.persona?.conversations_started ?? 0
  const msgs = payloads.value.persona?.messages_sent ?? 0
  if (!convs || !msgs) return null
  return Math.max(1, Math.round(msgs / convs))
})

const personaEstimatedWords = computed(() => {
  const totalTokens = (payloads.value.persona?.input_tokens ?? 0) + (payloads.value.persona?.output_tokens ?? 0)
  return formatCount(Math.round(totalTokens * 0.75))
})

// ─── Ideask Helpers ─────────────────────────────────────────────────────────
const ideaskCompletionPct = computed(() => {
  const assigned = payloads.value.ideask?.tasks_assigned ?? 0
  const completed = payloads.value.ideask?.tasks_completed ?? 0
  if (!assigned) return 0
  return Math.min(100, Math.round((completed / assigned) * 100))
})

// ─── Drive Helpers ──────────────────────────────────────────────────────────
const driveAvgFileSize = computed(() => {
  const count = payloads.value.drive?.file_count ?? 0
  const bytes = payloads.value.drive?.total_bytes ?? 0
  if (!count || !bytes) return ''
  return formatBytes(Math.round(bytes / count))
})

const driveCategories = computed(() => {
  const list = payloads.value.drive?.type_breakdown ?? []
  const total = list.reduce((sum, item) => sum + item.count, 0)
  if (!total) return []
  return list
    .slice()
    .sort((a, b) => b.count - a.count)
    .map((item) => ({
      ...item,
      pct: Math.max(4, Math.round((item.count / total) * 100)),
    }))
})

// ─── Metoer Helpers ─────────────────────────────────────────────────────────
const metoerReadPct = computed(() => {
  const total = payloads.value.metoer?.total_count ?? 0
  const unread = payloads.value.metoer?.unread_count ?? 0
  if (!total) return 100
  return Math.max(0, Math.min(100, Math.round(((total - unread) / total) * 100)))
})

const maxMetoerTopicCount = computed(() =>
  Math.max(1, ...(payloads.value.metoer?.top_topics ?? []).map((t) => t.count || 0)),
)

// ─── ElecPostal Helpers ─────────────────────────────────────────────────────
const mailSentPct = computed(() => {
  const sent = payloads.value.elecpostal?.emails_sent ?? 0
  const received = payloads.value.elecpostal?.emails_received ?? 0
  const total = sent + received
  if (!total) return 50
  return Math.min(92, Math.max(8, Math.round((sent / total) * 100)))
})

// ─── Shared Formatters ──────────────────────────────────────────────────────
function clampRatio(val: number): number {
  const normalized = val > 1 ? val / 100 : val
  return Math.max(0, Math.min(1, normalized))
}

function listJoin(parts: string[]): string {
  return new Intl.ListFormat(locale.value, { style: 'long', type: 'conjunction' }).format(parts)
}

function weekdayLabel(raw?: string | null): string {
  const normalized = raw?.trim().toLowerCase() ?? ''
  if (!normalized) return ''
  const day = WEEKDAYS.find((d) => normalized === d.full.toLowerCase() || normalized.startsWith(d.short.toLowerCase()))
  return day ? t(`rewind.doc.weekdaysLong.${day.full.toLowerCase()}`) : (raw ?? '')
}

function mediaDomainLabel(key: string): string {
  const path = `pulsar.domains.${key}`
  return te(path) ? t(path) : key
}

function fileTypeLabel(category: string): string {
  const path = `rewind.fileTypes.${category.toLowerCase()}`
  return te(path) ? t(path) : category
}

function monthShortLabel(idx: number, fallback: string): string {
  if (idx < 0 || idx > 11) return fallback
  return new Intl.DateTimeFormat(locale.value, { month: 'short', timeZone: 'UTC' })
    .format(new Date(Date.UTC(2026, idx, 1)))
}

function isMatchingWeekday(day: { short: string; full: string }, target: string): boolean {
  const normalized = target.trim().toLowerCase()
  return normalized === day.full.toLowerCase() || normalized.startsWith(day.short.toLowerCase())
}

function formatDateShort(raw: string): string {
  const clean = raw.slice(0, 10)
  const parts = clean.split('-')
  if (parts.length !== 3) return raw
  const year = Number(parts[0])
  const monthIdx = Number(parts[1]) - 1
  const day = Number(parts[2])
  if (monthIdx < 0 || monthIdx > 11 || !Number.isFinite(day)) return clean
  const date = new Date(Date.UTC(year, monthIdx, day))
  if (Number.isNaN(date.getTime())) return clean
  return new Intl.DateTimeFormat(locale.value, { month: 'short', day: 'numeric', timeZone: 'UTC' })
    .format(date)
}

function chatLabel(chat?: { id: string; name?: string | null } | null): string {
  const name = chat?.name?.trim()
  if (name) return name
  return chat?.id
    ? t('rewind.doc.chatFallback', { id: chat.id.slice(0, 8) })
    : t('rewind.doc.chatUnnamed')
}

function partnerLabel(partner: {
  account_id: string
  username?: string | null
  nick?: string | null
}): string {
  return partner.nick?.trim() || partner.username?.trim() || t('rewind.doc.userFallback', { id: partner.account_id.slice(0, 8) })
}

function formatInteger(value: number): string {
  return new Intl.NumberFormat().format(Math.round(value))
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours >= 24) {
    const days = Math.floor(hours / 24)
    return t('rewind.doc.duration.daysHours', { days, hours: hours % 24 })
  }
  return t('rewind.doc.duration.hoursMinutes', { hours, minutes })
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
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      heroTl
        .from('.rewind-hero-orrery', {
          scale: 0.86,
          opacity: 0,
          duration: 1.15,
          ease: 'power2.out',
        })
        .from('.rewind-hero-kicker', { y: 12, opacity: 0, duration: 0.55 }, '-=0.8')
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

      root.querySelectorAll<HTMLElement>('.rewind-chapter').forEach((chapter) => {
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

        const verticalBars = chapter.querySelectorAll('.rewind-bar-y')
        if (verticalBars.length) {
          gsap.from(verticalBars, {
            scaleY: 0,
            duration: 0.75,
            stagger: 0.035,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: chapter,
              start: 'top 74%',
              once: true,
            },
          })
        }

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
