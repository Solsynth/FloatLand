<template>
  <NuxtLayout name="app">
    <div class="mx-auto w-full max-w-5xl space-y-4">
      <ConsolePanel v-if="pending && !media" flush>
        <LoadingSkeleton variant="feed" :rows="2" />
      </ConsolePanel>

      <section
        v-else-if="!media"
        class="plate mx-auto max-w-xl p-8 text-center space-y-3"
      >
        <div
          class="mx-auto grid size-12 place-items-center rounded-control bg-base-100 text-dim"
        >
          <IconMusic class="size-6" aria-hidden="true" />
        </div>
        <h1 class="title text-lg text-base-content">{{ t('pulsar.mediaShare.notFoundTitle') }}</h1>
        <p class="voice text-sm">
          {{ t('pulsar.mediaShare.notFoundDesc') }}
        </p>
        <div class="pt-2">
          <NuxtLink to="/" class="btn btn-sm bg-base-100 text-base-content hover:bg-base-200 gap-1.5">
            <IconArrowLeft class="size-4" aria-hidden="true" />
            <span>{{ t('pulsar.mediaShare.backHome') }}</span>
          </NuxtLink>
        </div>
      </section>

      <template v-else>
        <!-- Hero Island -->
        <article class="plate overflow-hidden">
          <!-- Atmospheric Banner -->
          <div class="relative h-40 w-full overflow-hidden bg-base-200 sm:h-52">
            <FileImage
              v-if="media.banner_url"
              :src="media.banner_url"
              :alt="media.title"
              class="h-full w-full object-cover"
            />
            <template v-else-if="coverUrl">
              <FileImage
                :src="coverUrl"
                :alt="media.title"
                aria-hidden="true"
                class="h-full w-full scale-110 object-cover opacity-45 blur-2xl saturate-125"
              />
              <div
                class="pointer-events-none absolute inset-0 bg-gradient-to-t from-raised/70 via-base-200/20 to-transparent"
              />
            </template>
            <div
              v-else
              class="h-full w-full bg-gradient-to-br from-primary/20 via-base-200 to-base-300"
            />

            <div class="absolute right-3 top-3 flex items-center gap-1.5">
              <a
                v-if="appDeepLink"
                :href="appDeepLink"
                class="btn btn-xs h-8 rounded-chip bg-black/45 px-2.5 text-white backdrop-blur-md hover:bg-black/65 gap-1.5"
                :aria-label="t('pulsar.mediaShare.openAppAria')"
                :title="t('pulsar.mediaShare.openAppAria')"
              >
                <IconSmartphone class="size-3.5" aria-hidden="true" />
                <span class="hidden sm:inline">{{ t('pulsar.mediaShare.openApp') }}</span>
              </a>
              <button
                type="button"
                class="btn btn-xs h-8 rounded-chip bg-black/45 px-2.5 text-white backdrop-blur-md hover:bg-black/65"
                :disabled="refreshing"
                :aria-label="t('pulsar.mediaShare.refreshAria')"
                @click="refreshAll"
              >
                <IconRefreshCw
                  class="size-3.5"
                  :class="{ 'animate-spin': refreshing }"
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                class="btn btn-xs h-8 rounded-chip bg-black/45 px-2.5 text-white backdrop-blur-md hover:bg-black/65 gap-1.5"
                :aria-label="t('pulsar.mediaShare.shareAria')"
                @click="sharePage"
              >
                <IconCheck v-if="copiedLink" class="size-3.5 text-success" aria-hidden="true" />
                <IconShare2 v-else class="size-3.5" aria-hidden="true" />
                <span class="hidden sm:inline">{{ copiedLink ? t('pulsar.mediaShare.copied') : t('pulsar.mediaShare.share') }}</span>
              </button>
            </div>
          </div>

          <!-- Hero Body: only the cover artwork crosses the banner seam so the title always sits cleanly inside the plate -->
          <div class="px-5 pb-6 pt-0 sm:px-7 sm:pb-7">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
              <div
                class="-mt-14 shrink-0 overflow-hidden rounded-card bg-base-200 ring-4 ring-raised sm:-mt-16"
                :class="coverAspectClass"
              >
                <FileImage
                  v-if="coverUrl"
                  :src="coverUrl"
                  :alt="media.title"
                  class="h-full w-full object-cover"
                />
                <div
                  v-else
                  class="grid h-full w-full place-items-center bg-base-200 text-dim"
                >
                  <component :is="domainIcon(media.domain)" class="size-8" aria-hidden="true" />
                </div>
              </div>

              <div class="min-w-0 flex-1 space-y-1.5 sm:pt-4">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="chip chip-active !px-2.5 !py-1 text-2xs">
                    <component :is="domainIcon(media.domain)" class="size-3" aria-hidden="true" />
                    <span>{{ domainLabel(media.domain) }}</span>
                  </span>
                  <span
                    v-if="media.active_listener_count > 0"
                    class="chip !bg-success/15 !px-2.5 !py-1 text-2xs font-semibold text-success"
                  >
                    <span class="dot dot-live bg-success" aria-hidden="true" />
                    <span>{{ t('pulsar.mediaShare.activeNowCount', { count: media.active_listener_count }) }}</span>
                  </span>
                </div>

                <h1 class="title text-2xl leading-snug text-base-content sm:text-3xl">
                  {{ media.title }}
                </h1>

                <p v-if="media.subtitle" class="text-base font-semibold text-primary">
                  {{ media.subtitle }}
                </p>

                <p v-if="media.caption" class="text-sm text-dim">
                  {{ media.caption }}
                </p>
              </div>
            </div>

            <!-- Summary -->
            <p
              v-if="summaryText"
              class="voice mt-5 max-w-3xl whitespace-pre-line text-sm leading-relaxed"
            >
              {{ summaryText }}
            </p>

            <!-- Genres & Creators -->
            <div
              v-if="media.genres?.length || media.creators?.length"
              class="mt-5 flex flex-wrap gap-2"
            >
              <span
                v-for="genre in media.genres"
                :key="genre"
                class="chip !bg-base-100 !px-3 !py-1 text-xs text-dim"
              >
                {{ genre }}
              </span>
              <span
                v-for="creator in media.creators"
                :key="`${creator.name}-${creator.role}`"
                class="chip !bg-base-100 !px-3 !py-1 text-xs text-base-content"
              >
                <span>{{ creator.name }}</span>
                <span v-if="creator.role" class="text-faint">· {{ creator.role }}</span>
              </span>
            </div>

            <!-- Key Metrics as distinct tonal tiles -->
            <div class="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div class="rounded-control bg-base-100/80 px-4 py-3">
                <div class="font-mono text-lg font-bold numeric text-base-content">
                  {{ Number(media.scrobble_count || 0).toLocaleString() }}
                </div>
                <div class="mt-0.5 text-xs text-faint">
                  {{ t('pulsar.mediaShare.plays') }}
                </div>
              </div>

              <div v-if="media.duration_seconds" class="rounded-control bg-base-100/80 px-4 py-3">
                <div class="font-mono text-lg font-bold numeric text-base-content">
                  {{ formatRuntime(media.duration_seconds) }}
                </div>
                <div class="mt-0.5 text-xs text-faint">
                  {{ t('pulsar.mediaShare.duration') }}
                </div>
              </div>

              <div v-if="media.release_date" class="rounded-control bg-base-100/80 px-4 py-3">
                <div class="font-mono text-base font-bold numeric text-base-content">
                  {{ media.release_date }}
                </div>
                <div class="mt-0.5 text-xs text-faint">
                  {{ t('pulsar.mediaShare.released') }}
                </div>
              </div>

              <div v-if="averageRating !== null" class="rounded-control bg-base-100/80 px-4 py-3">
                <div class="flex items-center gap-1.5 font-mono text-lg font-bold numeric text-amber-500 dark:text-amber-400">
                  <IconStar class="size-4 fill-current" aria-hidden="true" />
                  <span>{{ averageRating }}</span>
                </div>
                <div class="mt-0.5 text-xs text-faint">
                  {{ t(ratingCount === 1 ? 'pulsar.mediaShare.ratingOne' : 'pulsar.mediaShare.ratingMany', { count: ratingCount }) }}
                </div>
              </div>
              <div v-else-if="media.active_listener_count > 0" class="rounded-control bg-base-100/80 px-4 py-3">
                <div class="font-mono text-lg font-bold numeric text-primary">
                  {{ media.active_listener_count }}
                </div>
                <div class="mt-0.5 text-xs text-faint">
                  {{ t('pulsar.mediaShare.activeNow') }}
                </div>
              </div>
            </div>
          </div>
        </article>

        <!-- Open / Explore Work Links Island (tinted sheet so actions stand out without borders) -->
        <section v-if="workLinks.length" class="card-tint p-5 sm:p-6">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 class="title text-sm text-base-content">
                {{ workLinksHeading }}
              </h2>
              <p class="mt-0.5 text-xs text-dim">
                {{ t('pulsar.mediaShare.openDesc') }}
              </p>
            </div>
            <span v-if="hasDirectExternalLinks" class="mono-id">
              {{ t('pulsar.mediaShare.directCount', { count: directLinkCount }) }}
            </span>
          </div>

          <div class="mt-4 flex flex-wrap gap-2">
            <a
              v-for="link in workLinks"
              :key="link.url"
              :href="link.url"
              target="_blank"
              rel="noopener noreferrer"
              :title="link.direct ? t('pulsar.mediaShare.openOn', { label: link.label }) : t('pulsar.mediaShare.searchOn', { label: link.label })"
              class="btn btn-sm h-9 rounded-control px-3.5 gap-2 transition-colors"
              :class="
                link.direct
                  ? 'bg-primary text-primary-content hover:opacity-90'
                  : 'bg-base-100 text-base-content hover:bg-base-200'
              "
            >
              <span>{{ link.label }}</span>
              <IconArrowUpRight
                v-if="link.direct"
                class="size-3.5 opacity-80"
                aria-hidden="true"
              />
              <IconSearch
                v-else
                class="size-3.5 opacity-55"
                aria-hidden="true"
              />
            </a>
          </div>
        </section>

        <!-- Main + Side Rail Islands -->
        <div class="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <!-- Left column: Tracklist, Your activity, Reviews -->
          <div class="min-w-0 space-y-4">
            <!-- Album Tracklist (tonal rows, no dividers) -->
            <section v-if="media.tracks?.length" class="plate space-y-3 p-5 sm:p-6">
              <div class="flex items-center justify-between gap-2">
                <h2 class="title flex items-center gap-2 text-sm text-base-content">
                  <IconListMusic class="size-4 text-primary" aria-hidden="true" />
                  <span>{{ t('pulsar.mediaShare.tracklist') }}</span>
                </h2>
                <span class="mono-id">{{ t('pulsar.mediaShare.trackCount', { count: media.tracks.length }) }}</span>
              </div>

              <div class="space-y-1.5">
                <template
                  v-for="(track, idx) in media.tracks"
                  :key="track.recording_mbid || `${track.disc}-${track.position}-${idx}`"
                >
                  <a
                    v-if="track.recording_mbid"
                    :href="`https://musicbrainz.org/recording/${encodeURIComponent(track.recording_mbid)}`"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="group flex items-center gap-3 rounded-chip bg-base-100/75 px-3.5 py-2.5 text-sm transition-colors hover:bg-base-100"
                  >
                    <span class="w-6 shrink-0 text-right font-mono text-xs numeric text-faint">
                      {{ track.position ?? idx + 1 }}
                    </span>
                    <div class="min-w-0 flex-1">
                      <div class="truncate font-semibold text-base-content group-hover:text-primary">
                        {{ track.title }}
                      </div>
                      <div v-if="track.artist" class="truncate text-xs text-dim">
                        {{ track.artist }}
                      </div>
                    </div>
                    <span v-if="track.length_ms" class="shrink-0 font-mono text-xs numeric text-faint">
                      {{ formatTrackDuration(Math.round(track.length_ms / 1000)) }}
                    </span>
                    <IconArrowUpRight
                      class="size-3.5 shrink-0 text-faint opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </a>
                  <div
                    v-else
                    class="flex items-center gap-3 rounded-chip bg-base-100/75 px-3.5 py-2.5 text-sm"
                  >
                    <span class="w-6 shrink-0 text-right font-mono text-xs numeric text-faint">
                      {{ track.position ?? idx + 1 }}
                    </span>
                    <div class="min-w-0 flex-1">
                      <div class="truncate font-semibold text-base-content">
                        {{ track.title }}
                      </div>
                      <div v-if="track.artist" class="truncate text-xs text-dim">
                        {{ track.artist }}
                      </div>
                    </div>
                    <span v-if="track.length_ms" class="shrink-0 font-mono text-xs numeric text-faint">
                      {{ formatTrackDuration(Math.round(track.length_ms / 1000)) }}
                    </span>
                  </div>
                </template>
              </div>
            </section>

            <!-- Signed-in quick track, rate and review island -->
            <section v-if="catalogId && isAuthenticated" class="plate space-y-5 p-5 sm:p-6">
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 class="title text-sm text-base-content">
                    {{ t('pulsar.mediaShare.yourActivity') }}
                  </h2>
                  <p class="mt-0.5 text-xs text-dim">
                    {{ t('pulsar.mediaShare.yourActivityDesc') }}
                  </p>
                </div>
                <span
                  v-if="trackedStatusMeta"
                  class="chip !px-2.5 !py-1 text-2xs font-semibold"
                  :class="trackedStatusMeta.active"
                >
                  <span class="size-1.5 rounded-full" :class="trackedStatusMeta.dot" />
                  <span>{{ trackedStatusMeta.label }}</span>
                </span>
              </div>

              <!-- Status selector -->
              <div class="space-y-2">
                <div class="text-xs font-semibold text-dim">
                  {{ t('pulsar.mediaShare.status') }}
                </div>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="status in workStatuses"
                    :key="status.value"
                    type="button"
                    class="btn btn-xs h-8 rounded-chip px-3 text-2xs"
                    :class="statusPillClass(status.value)"
                    :disabled="savingStatus !== null"
                    :aria-pressed="trackedStatus === status.value"
                    @click="markStatus(status.value)"
                  >
                    <IconLoader
                      v-if="savingStatus === status.value"
                      class="size-3 animate-spin"
                      aria-hidden="true"
                    />
                    <span v-else class="size-1.5 rounded-full" :class="status.dot" />
                    <span>{{ status.label }}</span>
                  </button>
                </div>
              </div>

              <!-- Rating selector -->
              <div class="space-y-2">
                <div class="flex items-center gap-2">
                  <span class="text-xs font-semibold text-dim">
                    {{ t('pulsar.mediaShare.rating') }}
                  </span>
                  <span
                    v-if="myRating !== null"
                    class="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-500 dark:text-amber-400"
                  >
                    <IconStar class="size-3.5 fill-current" aria-hidden="true" />
                    {{ myRating }}/10
                  </span>
                </div>
                <div class="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                  <button
                    v-for="score in 10"
                    :key="score"
                    type="button"
                    class="h-9 rounded-chip font-mono text-xs transition-colors"
                    :class="
                      myRating === score
                        ? 'bg-amber-400/20 font-bold text-amber-600 dark:text-amber-400'
                        : 'bg-base-100 text-dim hover:bg-base-200 hover:text-base-content'
                    "
                    :aria-pressed="myRating === score"
                    :aria-label="t('pulsar.mediaShare.rateAria', { score })"
                    @click="selectRating(score)"
                  >
                    {{ score }}
                  </button>
                </div>
              </div>

              <!-- Review textarea -->
              <div class="space-y-2.5">
                <textarea
                  v-model="myBody"
                  rows="3"
                  :placeholder="t('pulsar.mediaShare.reviewPlaceholder')"
                  class="textarea w-full rounded-control bg-base-100 p-3.5 text-sm leading-relaxed"
                />

                <div
                  v-if="reviewError || reviewFeedback"
                  class="note"
                  :class="reviewError ? 'note-error' : 'note-success'"
                >
                  {{ reviewError || reviewFeedback }}
                </div>

                <div class="flex flex-wrap items-center justify-between gap-2">
                  <button
                    v-if="myReview"
                    type="button"
                    class="btn btn-xs btn-ghost gap-1 text-error"
                    :disabled="savingReview"
                    @click="removeMyReview"
                  >
                    <IconTrash2 class="size-3.5" aria-hidden="true" />
                    <span>{{ t('pulsar.mediaShare.deleteReview') }}</span>
                  </button>
                  <span v-else class="text-2xs text-faint">
                    {{ t('pulsar.mediaShare.reviewsPublic') }}
                  </span>

                  <button
                    type="button"
                    class="btn btn-sm btn-primary rounded-control"
                    :disabled="savingReview || !hasReviewInput || !hasReviewChanges"
                    @click="submitReview"
                  >
                    <IconLoader v-if="savingReview" class="size-3.5 animate-spin" aria-hidden="true" />
                    <span>{{ myReview ? t('pulsar.mediaShare.updateReview') : t('pulsar.mediaShare.saveReview') }}</span>
                  </button>
                </div>
              </div>

              <!-- Nested tonal tray for Favourite & Collections (replaces border-t divider) -->
              <div class="flex flex-wrap items-center gap-2 rounded-control bg-base-100/75 p-3">
                <button
                  type="button"
                  class="btn btn-sm rounded-chip gap-1.5"
                  :class="isFavourited ? 'btn-primary' : 'bg-raised text-base-content hover:bg-raised-hover'"
                  :disabled="savingFavourite"
                  @click="toggleFavourite"
                >
                  <IconLoader v-if="savingFavourite" class="size-4 animate-spin" aria-hidden="true" />
                  <IconHeart v-else class="size-4" :class="{ 'fill-current': isFavourited }" aria-hidden="true" />
                  <span>{{ isFavourited ? t('pulsar.mediaShare.favourited') : t('pulsar.mediaShare.favourite') }}</span>
                </button>

                <div v-if="collections.length" class="flex flex-wrap items-center gap-2">
                  <select
                    v-model="selectedCollection"
                    class="select select-sm rounded-chip bg-raised"
                  >
                    <option value="" disabled>{{ t('pulsar.mediaShare.addToCollection') }}</option>
                    <option v-for="col in collections" :key="col.id" :value="col.id">
                      {{ col.name }}
                    </option>
                  </select>
                  <button
                    type="button"
                    class="btn btn-sm rounded-chip bg-raised text-base-content hover:bg-raised-hover gap-1"
                    :disabled="!selectedCollection || savingCollection"
                    @click="addToCollection"
                  >
                    <IconLoader v-if="savingCollection" class="size-3.5 animate-spin" aria-hidden="true" />
                    <IconPlus v-else class="size-3.5" aria-hidden="true" />
                    <span>{{ t('pulsar.mediaShare.add') }}</span>
                  </button>
                </div>

                <span v-if="actionFeedback" class="ml-auto text-xs font-medium text-primary">
                  {{ actionFeedback }}
                </span>
              </div>
            </section>

            <!-- Reviews & Ratings Island -->
            <section v-if="catalogId" class="plate space-y-4 p-5 sm:p-6">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 class="title flex items-center gap-2 text-sm text-base-content">
                    <IconMessageCircle class="size-4 text-primary" aria-hidden="true" />
                    <span>{{ t('pulsar.mediaShare.reviewsRatings') }}</span>
                  </h2>
                  <p class="mt-0.5 text-xs text-dim">
                    {{ t(reviewTotal === 1 ? 'pulsar.mediaShare.reviewOne' : 'pulsar.mediaShare.reviewMany', { count: reviewTotal }) }}
                    <span v-if="averageRating !== null">
                      · {{ t('pulsar.mediaShare.average') }}
                      <strong class="font-mono text-base-content">{{ averageRating }}/10</strong>
                    </span>
                  </p>
                </div>
                <span v-if="!isAuthenticated" class="chip !bg-base-100 text-xs text-dim">
                  {{ t('pulsar.mediaShare.signInToReview') }}
                </span>
              </div>

              <div v-if="reviewsPending && !reviews.length" class="space-y-2.5">
                <div class="h-20 animate-pulse rounded-control bg-base-100/75" />
                <div class="h-20 animate-pulse rounded-control bg-base-100/75" />
              </div>

              <div v-else-if="reviews.length" class="space-y-2.5">
                <article
                  v-for="rev in reviews"
                  :key="rev.id"
                  class="space-y-2.5 rounded-control bg-base-100/80 p-4"
                >
                  <div class="flex items-center gap-2.5">
                    <UserAvatar
                      :picture-id="reviewAuthor(rev.account_id)?.profile?.picture?.id"
                      :name="authorLabel(rev.account_id)"
                      size="md"
                    />

                    <div class="min-w-0 flex-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <NuxtLink
                          v-if="reviewAuthor(rev.account_id)"
                          :to="authorLink(rev.account_id)"
                          class="truncate text-sm font-semibold text-base-content hover:text-primary"
                        >
                          {{ authorLabel(rev.account_id) }}
                        </NuxtLink>
                        <span v-else class="truncate text-sm font-semibold text-base-content">
                          {{ authorLabel(rev.account_id) }}
                        </span>
                        <span
                          v-if="isMyReview(rev)"
                          class="rounded-chip bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary"
                        >
                          {{ t('pulsar.mediaShare.you') }}
                        </span>
                      </div>
                      <span class="text-[11px] text-faint">
                        {{ formatReviewDate(rev.updated_at || rev.created_at) }}
                      </span>
                    </div>

                    <span
                      v-if="rev.rating"
                      class="inline-flex shrink-0 items-center gap-1 rounded-chip bg-amber-400/15 px-2.5 py-1 font-mono text-xs font-bold text-amber-600 dark:text-amber-400"
                    >
                      <IconStar class="size-3.5 fill-current" aria-hidden="true" />
                      {{ rev.rating }}/10
                    </span>
                  </div>

                  <p
                    v-if="rev.body"
                    class="whitespace-pre-line pl-[46px] text-sm leading-relaxed text-base-content/90"
                  >
                    {{ rev.body }}
                  </p>
                </article>
              </div>

              <div
                v-else
                class="rounded-control bg-base-100/70 px-4 py-6 text-center text-xs text-dim"
              >
                {{ t('pulsar.mediaShare.noReviews') }}
              </div>
            </section>
          </div>

          <!-- Right rail: Community overview & Rights notice -->
          <aside class="min-w-0 space-y-4">
            <!-- Community overview island -->
            <section v-if="catalogId" class="plate space-y-4 p-5">
              <div class="flex items-baseline justify-between gap-2">
                <h2 class="title text-sm text-base-content">
                  {{ t('pulsar.mediaShare.communityOverview') }}
                </h2>
                <span class="mono-id">{{ t(reviewTotal === 1 ? 'pulsar.mediaShare.reviewOne' : 'pulsar.mediaShare.reviewMany', { count: reviewTotal }) }}</span>
              </div>

              <!-- Score & histogram inside a nested tonal well -->
              <div class="space-y-4 rounded-control bg-base-100/80 p-4">
                <div class="flex items-center gap-3">
                  <span class="font-mono text-4xl font-extrabold numeric text-base-content">
                    {{ averageRating ?? "—" }}
                  </span>
                  <div>
                    <div class="flex items-center gap-1 text-amber-500 dark:text-amber-400">
                      <IconStar class="size-4 fill-current" aria-hidden="true" />
                      <span class="text-xs font-semibold">{{ t(ratingCount === 1 ? 'pulsar.mediaShare.ratingOne' : 'pulsar.mediaShare.ratingMany', { count: ratingCount }) }}</span>
                    </div>
                    <div class="mono-id mt-0.5">{{ t('pulsar.mediaShare.outOfTen') }}</div>
                  </div>
                </div>

                <div>
                  <div class="flex h-14 items-end gap-1">
                    <div
                      v-for="bucket in ratingDistribution"
                      :key="bucket.score"
                      class="flex h-full flex-1 flex-col justify-end"
                      :title="`${bucket.score}/10: ${bucket.count}`"
                    >
                      <div
                        class="w-full rounded-sm bg-amber-400/80"
                        :style="{ height: `${ratingBarHeight(bucket.count)}%` }"
                      />
                    </div>
                  </div>
                  <div class="mt-1 flex gap-1">
                    <span
                      v-for="bucket in ratingDistribution"
                      :key="`label-${bucket.score}`"
                      class="flex-1 text-center font-mono text-[9px] text-faint"
                    >
                      {{ bucket.score }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-3 gap-2 text-center">
                <div class="rounded-chip bg-base-100/75 px-2 py-2.5">
                  <div class="font-mono text-sm font-bold numeric text-base-content">
                    {{ reviewTotal }}
                  </div>
                  <div class="text-[11px] text-faint">{{ t('pulsar.mediaShare.reviewsStat') }}</div>
                </div>
                <div class="rounded-chip bg-base-100/75 px-2 py-2.5">
                  <div class="font-mono text-sm font-bold numeric text-base-content">
                    {{ trackerCount }}
                  </div>
                  <div class="text-[11px] text-faint">{{ t('pulsar.mediaShare.trackersStat') }}</div>
                </div>
                <div class="rounded-chip bg-base-100/75 px-2 py-2.5">
                  <div class="font-mono text-sm font-bold numeric text-base-content">
                    {{ scrobbleCount }}
                  </div>
                  <div class="text-[11px] text-faint">{{ t('pulsar.mediaShare.playsStat') }}</div>
                </div>
              </div>

              <div v-if="statusBreakdown.length" class="flex flex-wrap gap-1.5">
                <span
                  v-for="entry in statusBreakdown"
                  :key="entry.value"
                  class="chip !px-2.5 !py-1 text-2xs font-medium"
                  :class="entry.active"
                >
                  <span class="size-1.5 rounded-full" :class="entry.dot" />
                  <span>{{ entry.label }} · {{ entry.count }}</span>
                </span>
              </div>
            </section>

            <!-- Rights notice island -->
            <section class="plate p-5">
              <div class="flex gap-3">
                <div class="grid size-7 shrink-0 place-items-center rounded-chip bg-base-100 text-dim">
                  <IconInfo class="size-3.5" aria-hidden="true" />
                </div>
                <div class="space-y-1 text-xs leading-relaxed text-dim">
                  <p class="font-semibold text-base-content/85">
                    {{ t('pulsar.mediaShare.artworkNoticeTitle') }}
                  </p>
                  <p>
                    {{ t('pulsar.mediaShare.artworkNotice') }}
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </template>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import {
  IconBookOpen,
  IconDisc,
  IconFilm,
  IconGamepad2,
  IconMusic,
  IconTv,
} from "#components";
import type { SnAccount } from "~/types/auth";
import type {
  PulsarCollectionItem,
  PulsarReview,
  PulsarReviewStats,
  PulsarShelf,
  PulsarUnifiedMedia,
} from "~/types/pulsar";
import {
  addPulsarCollectionItem,
  addPulsarFavourite,
  createPulsarCollection,
  deletePulsarReview,
  fetchAccount,
  fetchPulsarCollection,
  fetchPulsarFavourites,
  fetchPulsarMedia,
  fetchPulsarMediaReviews,
  fetchPulsarMediaReviewStats,
  fetchPulsarMyCollections,
  fetchPulsarMyReview,
  removePulsarFavourite,
  savePulsarReview,
  updatePulsarCollectionItem,
} from "~/utils/api";

type WorkStatus =
  | "watching"
  | "plan_to_watch"
  | "completed"
  | "on_hold"
  | "dropped";

interface WorkLinkItem {
  platform: string;
  label: string;
  url: string;
  direct: boolean;
}

const props = defineProps<{
  id: string;
}>();

const { t, te, locale } = useI18n();
const auth = useAuth();
const isAuthenticated = computed(() => auth.isAuthenticated.value);

const { data: media, pending, refresh: refreshMedia } = await useAsyncData<PulsarUnifiedMedia | null>(
  () => `pulsar-media-${props.id}`,
  () => fetchPulsarMedia(props.id),
  { watch: [() => props.id] },
);

const catalogId = computed(() => {
  const id = media.value?.id;
  if (!id || id === "00000000-0000-0000-0000-000000000000") return "";
  return id;
});

// Wakes the Solian client and opens this work's share page (`/share/m/:id`).
const appDeepLink = computed(() => {
  const target = catalogId.value || props.id;
  return target ? `solian://share/m/${encodeURIComponent(target)}` : null;
});

const reviewKey = computed(() => `pulsar-media-reviews-${props.id}`);

const {
  data: reviewData,
  pending: reviewsPending,
  refresh: refreshReviews,
} = await useAsyncData(
  () => reviewKey.value,
  async (): Promise<{
    reviews: PulsarReview[];
    stats: PulsarReviewStats | null;
  }> => {
    if (!catalogId.value) return { reviews: [], stats: null };
    const [list, stats] = await Promise.all([
      fetchPulsarMediaReviews(catalogId.value, 50),
      fetchPulsarMediaReviewStats(catalogId.value),
    ]);
    return { reviews: list.items, stats };
  },
  { watch: [catalogId] },
);

const reviews = computed(() => reviewData.value?.reviews ?? []);
const reviewStats = computed(() => reviewData.value?.stats ?? null);

const coverUrl = computed(
  () => media.value?.artwork_url || media.value?.image_url || "",
);
const summaryText = computed(
  () => media.value?.description?.trim() || media.value?.bio?.trim() || "",
);

const coverAspectClass = computed(() => {
  switch (media.value?.domain) {
    case "anime":
    case "book":
    case "video":
      return "h-36 w-28 sm:h-44 sm:w-32";
    default:
      return "h-28 w-28 sm:h-36 sm:w-36";
  }
});

const workLinksHeading = computed(() => {
  switch (media.value?.domain) {
    case "music":
      return t("pulsar.mediaShare.headingListen");
    case "anime":
    case "video":
      return t("pulsar.mediaShare.headingWatch");
    case "book":
      return t("pulsar.mediaShare.headingRead");
    case "game":
    case "gaming":
      return t("pulsar.mediaShare.headingPlay");
    default:
      return t("pulsar.mediaShare.headingOpen");
  }
});

function normalizePlatformKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function buildProviderDirectLink(
  rawProvider: string,
  rawId: string,
  domain: string,
  entityHint = "",
): WorkLinkItem | null {
  const provider = normalizePlatformKey(rawProvider);
  const id = rawId.trim();
  if (!provider || !id) return null;

  const hint = entityHint.toLowerCase();

  switch (provider) {
    case "apple":
    case "applemusic":
    case "appleid":
    case "applemusicid":
    case "am": {
      // Apple Music personal library IDs (e.g. "i.mmpeeg9hg3KQX82") are private
      // to the scrobbler's library and 404 on music.apple.com; only numeric
      // catalog IDs resolve to a public direct link.
      if (!/^\d+$/.test(id)) return null;
      const kind = hint === "album" ? "album" : "song";
      return {
        platform: "applemusic",
        label: "Apple Music",
        url: `https://music.apple.com/${kind}/${encodeURIComponent(id)}`,
        direct: true,
      };
    }
    case "netease":
    case "neteaseid":
    case "neteasecloudmusic":
    case "ncm":
    case "ncmid": {
      const kind = hint === "album" ? "album" : "song";
      return {
        platform: "netease",
        label: "NetEase Cloud Music",
        url: `https://music.163.com/${kind}?id=${encodeURIComponent(id)}`,
        direct: true,
      };
    }
    case "spotify":
    case "spotifyid": {
      const kind =
        hint === "album" || hint === "artist" || hint === "episode"
          ? hint
          : "track";
      return {
        platform: "spotify",
        label: "Spotify",
        url: `https://open.spotify.com/${kind}/${encodeURIComponent(id)}`,
        direct: true,
      };
    }
    case "qq":
    case "qqmusic":
    case "qqmusicid":
      return {
        platform: "qqmusic",
        label: "QQ Music",
        url: `https://y.qq.com/n/ryqq/songDetail/${encodeURIComponent(id)}`,
        direct: true,
      };
    case "youtube":
    case "youtubeid":
    case "yt":
      return {
        platform: domain === "music" ? "youtubemusic" : "youtube",
        label: domain === "music" ? "YouTube Music" : "YouTube",
        url:
          domain === "music"
            ? `https://music.youtube.com/watch?v=${encodeURIComponent(id)}`
            : `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`,
        direct: true,
      };
    case "youtubemusic":
    case "ytm":
      return {
        platform: "youtubemusic",
        label: "YouTube Music",
        url: `https://music.youtube.com/watch?v=${encodeURIComponent(id)}`,
        direct: true,
      };
    case "bilibili":
    case "bvid":
      return {
        platform: "bilibili",
        label: "Bilibili",
        url: `https://www.bilibili.com/video/${encodeURIComponent(id)}`,
        direct: true,
      };
    case "musicbrainz":
    case "mbid":
    case "recordingmbid":
    case "releasembid": {
      const kind =
        provider === "releasembid" || hint === "release" || hint === "album"
          ? "release"
          : "recording";
      return {
        platform: "musicbrainz",
        label: "MusicBrainz",
        url: `https://musicbrainz.org/${kind}/${encodeURIComponent(id)}`,
        direct: true,
      };
    }
    case "anilist":
    case "anilistid":
      return {
        platform: "anilist",
        label: "AniList",
        url: `https://anilist.co/${domain === "book" ? "manga" : "anime"}/${encodeURIComponent(id)}`,
        direct: true,
      };
    case "mal":
    case "malid":
    case "myanimelist":
      return {
        platform: "myanimelist",
        label: "MyAnimeList",
        url: `https://myanimelist.net/${domain === "book" ? "manga" : "anime"}/${encodeURIComponent(id)}`,
        direct: true,
      };
    case "bgm":
    case "bangumi":
    case "bangumiid":
      return {
        platform: "bangumi",
        label: "Bangumi",
        url: `https://bgm.tv/subject/${encodeURIComponent(id)}`,
        direct: true,
      };
    case "imdb":
    case "imdbid":
      return {
        platform: "imdb",
        label: "IMDb",
        url: `https://www.imdb.com/title/${encodeURIComponent(id)}`,
        direct: true,
      };
    case "tmdb":
    case "tmdbid": {
      const kind = hint === "tv" || hint === "series" ? "tv" : "movie";
      return {
        platform: "tmdb",
        label: "TMDB",
        url: `https://www.themoviedb.org/${kind}/${encodeURIComponent(id)}`,
        direct: true,
      };
    }
    case "steam":
    case "steamid":
    case "steamappid":
      return {
        platform: "steam",
        label: "Steam",
        url: `https://store.steampowered.com/app/${encodeURIComponent(id)}`,
        direct: true,
      };
    case "douban":
    case "doubanid":
      return {
        platform: "douban",
        label: "Douban",
        url:
          domain === "book"
            ? `https://book.douban.com/subject/${encodeURIComponent(id)}/`
            : `https://movie.douban.com/subject/${encodeURIComponent(id)}/`,
        direct: true,
      };
    case "goodreads":
    case "goodreadsid":
      return {
        platform: "goodreads",
        label: "Goodreads",
        url: `https://www.goodreads.com/book/show/${encodeURIComponent(id)}`,
        direct: true,
      };
    case "openlibrary":
    case "openlibraryid":
      return {
        platform: "openlibrary",
        label: "Open Library",
        url: `https://openlibrary.org/works/${encodeURIComponent(id)}`,
        direct: true,
      };
    case "isbn":
    case "isbn13":
    case "isbn10":
      return {
        platform: "openlibrary",
        label: "Open Library",
        url: `https://openlibrary.org/isbn/${encodeURIComponent(id)}`,
        direct: true,
      };
    default:
      return null;
  }
}

function parseUrnDirectLink(urn: string | undefined, domain: string): WorkLinkItem | null {
  if (!urn) return null;
  const parts = urn.split(":").map((part) => part.trim()).filter(Boolean);
  // Typical Pulsar URNs:
  //   pulsar:<domain>:<source>:<provider>:<id>          (e.g. pulsar:music:groovybox:netease:123456)
  //   pulsar:<domain>:<provider>:<id>                   (e.g. pulsar:anime:bangumi:123456)
  //   pulsar:<domain>:<provider>:<entity>:<id>          (e.g. pulsar:music:spotify:track:abc)
  if (parts.length < 4 || parts[0] !== "pulsar") return null;

  const urnDomain = parts[1] || domain;
  const rawId = parts[parts.length - 1] || "";

  // Check the segment immediately before the ID as provider first
  const candidateProvider = parts[parts.length - 2] || "";
  const direct = buildProviderDirectLink(candidateProvider, rawId, urnDomain);
  if (direct) return direct;

  // Fallback: check one segment earlier as provider with parts[len-2] as entity hint
  if (parts.length >= 5) {
    const earlierProvider = parts[parts.length - 3] || "";
    return buildProviderDirectLink(earlierProvider, rawId, urnDomain, candidateProvider);
  }
  return null;
}

const workLinks = computed<WorkLinkItem[]>(() => {
  const item = media.value;
  if (!item) return [];

  const result: WorkLinkItem[] = [];
  const seenUrls = new Set<string>();
  const seenPlatforms = new Set<string>();

  const pushLink = (entry: WorkLinkItem | null) => {
    if (!entry) return;
    const key = normalizePlatformKey(entry.platform || entry.label);
    if (!entry.url || seenUrls.has(entry.url) || (key && seenPlatforms.has(key))) {
      return;
    }
    seenUrls.add(entry.url);
    if (key) seenPlatforms.add(key);
    result.push(entry);
  };

  // 1. Direct external_links returned by the API
  for (const link of item.external_links ?? []) {
    if (link?.url) {
      pushLink({
        platform: link.platform || link.label,
        label: link.label || link.platform,
        url: link.url,
        direct: true,
      });
    }
  }

  // 2. Direct link parsed from the Pulsar URN (e.g. pulsar:music:groovybox:netease:<id>)
  pushLink(parseUrnDirectLink(item.urn, item.domain));

  // 3. Direct links synthesized from external_ids when present
  for (const [provider, rawId] of Object.entries(item.external_ids ?? {})) {
    if (typeof rawId === "string" && rawId.trim()) {
      pushLink(buildProviderDirectLink(provider, rawId, item.domain));
    }
  }

  // 4. Domain-aware search fallbacks for platforms without a direct ID
  const queryParts = [item.title, item.subtitle].filter(
    (part): part is string => Boolean(part && part.trim()),
  );
  const fullQuery = encodeURIComponent(queryParts.join(" "));
  const titleQuery = encodeURIComponent(item.title || "");

  if (fullQuery) {
    switch (item.domain) {
      case "music":
        pushLink({
          platform: "applemusic",
          label: "Apple Music",
          url: `https://music.apple.com/search?term=${fullQuery}`,
          direct: false,
        });
        pushLink({
          platform: "spotify",
          label: "Spotify",
          url: `https://open.spotify.com/search/${fullQuery}`,
          direct: false,
        });
        pushLink({
          platform: "netease",
          label: "NetEase Cloud Music",
          url: `https://music.163.com/#/search/m/?s=${fullQuery}`,
          direct: false,
        });
        pushLink({
          platform: "youtubemusic",
          label: "YouTube Music",
          url: `https://music.youtube.com/search?q=${fullQuery}`,
          direct: false,
        });
        pushLink({
          platform: "lastfm",
          label: "Last.fm",
          url: `https://www.last.fm/search?q=${fullQuery}`,
          direct: false,
        });
        pushLink({
          platform: "musicbrainz",
          label: "MusicBrainz",
          url: `https://musicbrainz.org/search?query=${fullQuery}&type=recording`,
          direct: false,
        });
        break;
      case "anime":
        pushLink({
          platform: "bangumi",
          label: "Bangumi",
          url: `https://bgm.tv/subject_search/${titleQuery}?cat=2`,
          direct: false,
        });
        pushLink({
          platform: "anilist",
          label: "AniList",
          url: `https://anilist.co/search/anime?search=${titleQuery}`,
          direct: false,
        });
        pushLink({
          platform: "myanimelist",
          label: "MyAnimeList",
          url: `https://myanimelist.net/anime.php?q=${titleQuery}`,
          direct: false,
        });
        break;
      case "book":
        pushLink({
          platform: "goodreads",
          label: "Goodreads",
          url: `https://www.goodreads.com/search?q=${fullQuery}`,
          direct: false,
        });
        pushLink({
          platform: "openlibrary",
          label: "Open Library",
          url: `https://openlibrary.org/search?q=${fullQuery}`,
          direct: false,
        });
        pushLink({
          platform: "douban",
          label: "Douban",
          url: `https://search.douban.com/book/subject_search?search_text=${fullQuery}`,
          direct: false,
        });
        break;
      case "video":
        pushLink({
          platform: "tmdb",
          label: "TMDB",
          url: `https://www.themoviedb.org/search?query=${titleQuery}`,
          direct: false,
        });
        pushLink({
          platform: "imdb",
          label: "IMDb",
          url: `https://www.imdb.com/find/?q=${titleQuery}`,
          direct: false,
        });
        pushLink({
          platform: "letterboxd",
          label: "Letterboxd",
          url: `https://letterboxd.com/search/${titleQuery}/`,
          direct: false,
        });
        break;
      case "game":
      case "gaming":
        pushLink({
          platform: "steam",
          label: "Steam",
          url: `https://store.steampowered.com/search/?term=${titleQuery}`,
          direct: false,
        });
        pushLink({
          platform: "igdb",
          label: "IGDB",
          url: `https://www.igdb.com/search?q=${titleQuery}`,
          direct: false,
        });
        pushLink({
          platform: "metacritic",
          label: "Metacritic",
          url: `https://www.metacritic.com/search/${titleQuery}/`,
          direct: false,
        });
        break;
      default:
        pushLink({
          platform: "wikipedia",
          label: "Wikipedia",
          url: `https://en.wikipedia.org/w/index.php?search=${fullQuery}`,
          direct: false,
        });
        break;
    }
  }

  return result;
});

const directLinkCount = computed(
  () => workLinks.value.filter((link) => link.direct).length,
);
const hasDirectExternalLinks = computed(() => directLinkCount.value > 0);

const seoTitle = computed(() => {
  if (!media.value) return t("pulsar.mediaShare.seoTitleFallback");
  return media.value.subtitle
    ? `${media.value.title} · ${media.value.subtitle}`
    : t("pulsar.mediaShare.seoTitleByTitle", { title: media.value.title });
});

const seoDescription = computed(() => {
  if (!media.value) return t("pulsar.mediaShare.seoDescriptionFallback");
  if (media.value.description?.trim()) return media.value.description.trim();
  if (media.value.subtitle)
    return t("pulsar.mediaShare.seoDescriptionBy", {
      title: media.value.title,
      creator: media.value.subtitle,
    });
  return t("pulsar.mediaShare.seoDescriptionByTitle", { title: media.value.title });
});

const ogType = computed(() => {
  switch (media.value?.domain) {
    case "music":
      return "music.song";
    case "video":
    case "anime":
      return "video.movie";
    default:
      return "website";
  }
});

// Only pass the canonical catalog id — a share route may arrive with a URN,
// while the OG endpoint resolves catalog rows by id.
const ogMediaId = computed(() => media.value?.id || props.id);

defineOgImage("PulsarMediaOgImage", {
  mediaId: ogMediaId,
});

useSolarSeo({
  title: () => seoTitle.value,
  description: () => seoDescription.value,
  image: () => coverUrl.value,
  url: () =>
    media.value?.share_url ||
    `https://solian.app/share/m/${encodeURIComponent(props.id)}`,
  type: "website",
});

useSeoMeta({
  // Share links are public previews, not canonical pages: keep them out of
  // search results even when a crawler reaches them through an old link.
  robots: "noindex, nofollow",
  ogType: () => ogType.value as "website" | "music.song" | "video.movie",
  twitterCard: "summary_large_image",
});

// Reviews, ratings and collections state
const myReview = ref<PulsarReview | null>(null);
const myRating = ref<number | null>(null);
const myBody = ref("");
const savingReview = ref(false);
const reviewError = ref("");
const reviewFeedback = ref("");

const collections = ref<PulsarShelf[]>([]);
const selectedCollection = ref("");
const isFavourited = ref(false);
const savingFavourite = ref(false);
const savingCollection = ref(false);
const actionFeedback = ref("");

const trackedCollection = ref<PulsarShelf | null>(null);
const trackedItem = ref<PulsarCollectionItem | null>(null);
const savingStatus = ref<WorkStatus | null>(null);
const refreshing = ref(false);
const copiedLink = ref(false);

const accountCache = ref<Record<string, SnAccount | null>>({});

const workStatuses = computed<Array<{
  value: WorkStatus;
  label: string;
  dot: string;
  active: string;
}>>(() => [
  {
    value: "watching",
    label: t("pulsar.statuses.watching"),
    dot: "bg-sky-400",
    active: "!bg-sky-500/15 text-sky-600 dark:text-sky-400",
  },
  {
    value: "plan_to_watch",
    label: t("pulsar.statuses.plan_to_watch"),
    dot: "bg-violet-400",
    active: "!bg-violet-500/15 text-violet-600 dark:text-violet-400",
  },
  {
    value: "completed",
    label: t("pulsar.statuses.completed"),
    dot: "bg-emerald-400",
    active: "!bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  {
    value: "on_hold",
    label: t("pulsar.statuses.on_hold"),
    dot: "bg-amber-400",
    active: "!bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  {
    value: "dropped",
    label: t("pulsar.statuses.dropped"),
    dot: "bg-rose-400",
    active: "!bg-rose-500/15 text-rose-600 dark:text-rose-400",
  },
]);

const trackedStatus = computed<WorkStatus | "">(
  () => (trackedItem.value?.status as WorkStatus | undefined) || "",
);
const trackedStatusMeta = computed(() =>
  workStatuses.value.find((status) => status.value === trackedStatus.value) ?? null,
);

const ratingCount = computed(() => Number(reviewStats.value?.count ?? 0));
const reviewTotal = computed(() =>
  Number(reviewStats.value?.review_count ?? reviewStats.value?.count ?? 0),
);
const trackerCount = computed(() => Number(reviewStats.value?.tracker_count ?? 0));
const scrobbleCount = computed(() => Number(reviewStats.value?.scrobble_count ?? 0));

const averageRating = computed(() => {
  if (ratingCount.value === 0) return null;
  const value = reviewStats.value?.average ?? reviewStats.value?.average_rating;
  return typeof value === "number" && value > 0 ? value.toFixed(1) : null;
});

const ratingDistribution = computed(() => {
  const distribution = reviewStats.value?.distribution ?? {};
  return Array.from({ length: 10 }, (_, index) => {
    const score = index + 1;
    return {
      score,
      count: Number(distribution[score] ?? distribution[String(score)] ?? 0),
    };
  });
});

const maxRatingBucket = computed(() =>
  Math.max(1, ...ratingDistribution.value.map((bucket) => bucket.count)),
);

const statusBreakdown = computed(() =>
  workStatuses.value
    .map((status) => ({
      ...status,
      count: Number(reviewStats.value?.status_counts?.[status.value] ?? 0),
    }))
    .filter((entry) => entry.count > 0),
);

const hasReviewInput = computed(
  () => myRating.value !== null || myBody.value.trim().length > 0,
);

const hasReviewChanges = computed(() => {
  const existingRating = myReview.value?.rating ?? null;
  const existingBody = myReview.value?.body?.trim() ?? "";
  return (
    myRating.value !== existingRating || myBody.value.trim() !== existingBody
  );
});

function ratingBarHeight(count: number): number {
  if (count <= 0) return 0;
  return Math.max(8, (count / maxRatingBucket.value) * 100);
}

function statusPillClass(value: WorkStatus): string {
  const status = workStatuses.value.find((entry) => entry.value === value);
  if (trackedStatus.value === value && status) return status.active;
  return "bg-base-100 text-dim hover:bg-base-200 hover:text-base-content";
}

function domainIcon(domain: string) {
  switch (domain) {
    case "music":
      return IconMusic;
    case "anime":
      return IconTv;
    case "book":
      return IconBookOpen;
    case "video":
      return IconFilm;
    case "game":
    case "gaming":
      return IconGamepad2;
    default:
      return IconDisc;
  }
}

async function loadReviewAccounts(list: PulsarReview[]) {
  const ids = [...new Set(list.map((review) => review.account_id).filter(Boolean))];
  const missing = ids.filter((id) => !(id in accountCache.value));
  if (!missing.length) return;
  await Promise.all(
    missing.map(async (id) => {
      try {
        accountCache.value[id] = await fetchAccount(id);
      } catch {
        accountCache.value[id] = null;
      }
    }),
  );
}

watch(
  reviews,
  (list) => {
    if (!import.meta.client || !list.length) return;
    void loadReviewAccounts(list);
  },
  { immediate: true },
);

function reviewAuthor(accountId: string): SnAccount | null {
  return accountCache.value[accountId] ?? null;
}

function authorLabel(accountId: string): string {
  const account = reviewAuthor(accountId);
  if (account) return account.nick || account.name;
  return accountId in accountCache.value
    ? t("pulsar.mediaShare.memberFallback")
    : t("pulsar.mediaShare.loading");
}

function authorLink(accountId: string): string | undefined {
  const account = reviewAuthor(accountId);
  return account ? `/@${account.name}` : undefined;
}

function isMyReview(review: PulsarReview): boolean {
  return Boolean(auth.user.value?.id && review.account_id === auth.user.value.id);
}

async function loadMyReview() {
  if (!catalogId.value || !isAuthenticated.value) return;
  const mine = await fetchPulsarMyReview(catalogId.value);
  myReview.value = mine;
  myRating.value = mine?.rating ?? null;
  myBody.value = mine?.body ?? "";
}

async function loadFavourites() {
  if (!catalogId.value || !isAuthenticated.value) return;
  const favourites = await fetchPulsarFavourites(media.value?.domain);
  isFavourited.value = Boolean(
    favourites?.items?.some(
      (item) =>
        item.catalog_id === catalogId.value ||
        item.catalog_item?.id === catalogId.value,
    ),
  );
}

async function loadCollections() {
  if (!catalogId.value || !isAuthenticated.value) return;
  const shelves = await fetchPulsarMyCollections(50);
  collections.value = shelves.filter((shelf) => shelf.kind !== "favorites");

  trackedCollection.value = null;
  trackedItem.value = null;

  const domain = media.value?.domain;
  // The list endpoint does not embed items, so only same-domain collections
  // are fetched in full — that is where a tracked work can live.
  const candidates = collections.value
    .filter((shelf) => !domain || shelf.domain === domain)
    .slice(0, 12);

  const details = await Promise.all(
    candidates.map((shelf) => fetchPulsarCollection(shelf.id)),
  );

  for (const detail of details) {
    if (!detail) continue;
    const item = detail.items?.find(
      (entry) =>
        entry.catalog_id === catalogId.value ||
        entry.catalog_item?.id === catalogId.value,
    );
    if (item) {
      trackedCollection.value = detail;
      trackedItem.value = item;
      break;
    }
  }
}

async function loadSignedInData() {
  if (!catalogId.value || !isAuthenticated.value) return;
  await Promise.all([loadMyReview(), loadFavourites(), loadCollections()]);
}

watch(
  [catalogId, isAuthenticated],
  ([id, authed]) => {
    if (!id || !authed || !import.meta.client) return;
    void loadSignedInData();
  },
  { immediate: true },
);

async function markStatus(status: WorkStatus) {
  if (
    !media.value ||
    !catalogId.value ||
    !isAuthenticated.value ||
    savingStatus.value
  )
    return;
  if (trackedStatus.value === status) return;

  savingStatus.value = status;
  actionFeedback.value = "";

  try {
    if (trackedCollection.value && trackedItem.value) {
      const updated = await updatePulsarCollectionItem(
        trackedCollection.value.id,
        trackedItem.value.id,
        { status },
      );
      if (updated) trackedItem.value = updated;
    } else {
      let collection = collections.value.find(
        (shelf) => shelf.domain === media.value?.domain && shelf.kind !== "favorites",
      );

      if (!collection) {
        const created = await createPulsarCollection({
          domain: media.value.domain,
          kind: "watchlist",
          name: t("pulsar.mediaShare.watchlistName", {
            domain: domainLabel(media.value.domain),
          }),
        });
        if (!created) throw new Error(t("pulsar.mediaShare.watchlistCreateFailed"));
        collection = created;
        collections.value = [created, ...collections.value];
      }

      await addPulsarCollectionItem(collection.id, {
        catalog_id: catalogId.value,
        urn: media.value.urn,
        title: media.value.title,
        subtitle: media.value.subtitle,
        artwork_url: media.value.artwork_url,
        status,
      });
      await loadCollections();
    }

    await refreshReviews();
    actionFeedback.value = t("pulsar.mediaShare.statusMarked", {
      status: statusLabel(status),
    });
  } catch (err) {
    actionFeedback.value =
      err instanceof Error ? err.message : t("pulsar.mediaShare.statusUpdateFailed");
  } finally {
    savingStatus.value = null;
  }
}

function selectRating(score: number) {
  myRating.value = myRating.value === score ? null : score;
}

async function submitReview() {
  if (!catalogId.value) return;
  const body = myBody.value.trim();
  if (myRating.value === null && !body) {
    reviewError.value = t("pulsar.mediaShare.reviewNeedsInput");
    return;
  }

  savingReview.value = true;
  reviewError.value = "";
  reviewFeedback.value = "";
  try {
    myReview.value = await savePulsarReview({
      catalog_id: catalogId.value,
      rating: myRating.value ?? undefined,
      body: body || undefined,
    });
    reviewFeedback.value = t("pulsar.mediaShare.reviewSaved");
    await refreshReviews();
  } catch (err) {
    reviewError.value =
      err instanceof Error ? err.message : t("pulsar.mediaShare.reviewSaveFailed");
  } finally {
    savingReview.value = false;
  }
}

async function removeMyReview() {
  if (!myReview.value) return;
  savingReview.value = true;
  reviewError.value = "";
  reviewFeedback.value = "";
  try {
    await deletePulsarReview(myReview.value.id);
    myReview.value = null;
    myBody.value = "";
    myRating.value = null;
    reviewFeedback.value = t("pulsar.mediaShare.reviewRemoved");
    await refreshReviews();
  } catch (err) {
    reviewError.value =
      err instanceof Error ? err.message : t("pulsar.mediaShare.reviewDeleteFailed");
  } finally {
    savingReview.value = false;
  }
}

async function toggleFavourite() {
  if (!media.value || !catalogId.value || !isAuthenticated.value) return;
  savingFavourite.value = true;
  actionFeedback.value = "";
  try {
    if (isFavourited.value) {
      await removePulsarFavourite(catalogId.value);
      isFavourited.value = false;
      actionFeedback.value = t("pulsar.mediaShare.favouriteRemoved");
    } else {
      await addPulsarFavourite({
        catalog_id: catalogId.value,
        domain: media.value.domain,
        title: media.value.title,
        urn: media.value.urn,
      });
      isFavourited.value = true;
      actionFeedback.value = t("pulsar.mediaShare.favouriteAdded");
    }
  } catch (err) {
    actionFeedback.value =
      err instanceof Error ? err.message : t("pulsar.mediaShare.favouriteFailed");
  } finally {
    savingFavourite.value = false;
  }
}

async function addToCollection() {
  if (!media.value || !catalogId.value || !selectedCollection.value) return;
  savingCollection.value = true;
  actionFeedback.value = "";
  try {
    await addPulsarCollectionItem(selectedCollection.value, {
      catalog_id: catalogId.value,
      urn: media.value.urn,
      title: media.value.title,
      subtitle: media.value.subtitle,
      artwork_url: media.value.artwork_url,
    });
    actionFeedback.value = t("pulsar.mediaShare.collectionAdded");
    selectedCollection.value = "";
    await refreshReviews();
  } catch (err) {
    actionFeedback.value =
      err instanceof Error ? err.message : t("pulsar.mediaShare.collectionFailed");
  } finally {
    savingCollection.value = false;
  }
}

async function refreshAll() {
  refreshing.value = true;
  try {
    await Promise.all([
      refreshMedia(),
      refreshReviews(),
      isAuthenticated.value ? loadSignedInData() : Promise.resolve(),
    ]);
  } finally {
    refreshing.value = false;
  }
}

async function sharePage() {
  if (!import.meta.client) return;
  const url =
    media.value?.share_url ||
    `${window.location.origin}/share/m/${encodeURIComponent(props.id)}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: seoTitle.value, text: seoDescription.value, url });
    } catch {
      // The user dismissed the native share sheet.
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    copiedLink.value = true;
    actionFeedback.value = t("pulsar.mediaShare.linkCopied");
    setTimeout(() => {
      copiedLink.value = false;
    }, 2000);
  } catch {
    actionFeedback.value = url;
  }
}

function domainLabel(domain: string): string {
  const key = domain === "gaming" ? "game" : domain
  const path = `pulsar.domains.${key || "media"}`
  return te(path) ? t(path) : domain || t("pulsar.domains.media");
}

function statusLabel(status: WorkStatus): string {
  return workStatuses.value.find((entry) => entry.value === status)?.label ?? status;
}

function formatTrackDuration(sec: number): string {
  if (!sec || sec <= 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function formatRuntime(sec: number): string {
  if (!sec || sec <= 0) return "0m";
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m ${String(sec % 60).padStart(2, "0")}s`;
}

function formatReviewDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(locale.value, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
</script>
