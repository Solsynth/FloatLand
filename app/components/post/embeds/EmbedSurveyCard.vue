<template>
  <div class="overflow-hidden rounded-card bg-base-300/60" @click.stop>
    <div v-if="!surveyId" class="p-4 text-xs text-base-content/60">
      {{ t("post.embed.surveyUnavailable") }}
    </div>

    <div v-else-if="loading" class="flex items-center gap-2 p-4 text-xs text-base-content/60">
      <IconLoader class="h-4 w-4 animate-spin" />
      <span>{{ t("common.loading") }}</span>
    </div>

    <div v-else-if="error || !survey" class="p-4 text-xs text-error">
      {{ t("post.embed.surveyLoadFailed") }}
    </div>

    <button
      v-else
      type="button"
      class="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors"
      :class="interactive ? 'hover:bg-base-300/80' : 'cursor-default'"
      @click="interactive && openSurvey()"
    >
      <div class="min-w-0 flex-1 space-y-1">
        <div class="flex items-center gap-2">
          <IconClipboardList class="h-4 w-4 shrink-0 text-primary" />
          <span class="truncate text-sm font-semibold">
            {{ survey.title || t("post.embed.survey") }}
          </span>
        </div>
        <p
          v-if="survey.description"
          class="line-clamp-2 text-xs text-base-content/70"
        >
          {{ survey.description }}
        </p>
        <div class="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-base-content/60">
          <span>
            {{ t("post.embed.surveyQuestionsCount", { count: survey.questions.length }) }}
          </span>
          <span
            v-if="hasAnswered"
            class="inline-flex items-center gap-1 font-medium text-primary"
          >
            <IconCheckCircle2 class="h-3.5 w-3.5" />
            {{ t("post.embed.surveyAnswered") }}
          </span>
          <span
            v-else-if="isExpired"
            class="inline-flex items-center gap-1 font-medium text-dim"
          >
            <IconClock class="h-3.5 w-3.5" />
            {{ t("post.embed.surveyEnded") }}
          </span>
        </div>
      </div>
      <IconChevronRight
        v-if="interactive"
        class="h-4 w-4 shrink-0 text-base-content/50"
      />
    </button>

    <!-- Survey detail / submit modal -->
    <DialogRoot v-if="survey && interactive" v-model:open="dialogOpen">
      <DialogPortal>
        <DialogOverlay class="fixed inset-0 z-[100] bg-black/40" />
        <DialogContent
          class="fixed top-1/2 left-1/2 z-[101] max-h-[85vh] w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-box bg-base-100 p-6 shadow-lg"
        >
          <DialogTitle class="text-lg font-semibold">
            {{ survey.title || t("post.embed.surveyAnswerTitle") }}
          </DialogTitle>
          <DialogDescription
            v-if="survey.description"
            class="mt-1 text-sm text-base-content/65"
          >
            {{ survey.description }}
          </DialogDescription>

          <div
            v-if="isExpired"
            class="mt-3 flex items-center gap-2 rounded-chip bg-base-200/70 px-3 py-2 text-xs text-dim"
          >
            <IconClock class="h-4 w-4 shrink-0" />
            {{ t("post.embed.surveyEnded") }}
          </div>

          <!-- Answered: show what the reader chose, edited only on request -->
          <div v-if="hasAnswered && !editing" class="mt-4 space-y-3">
            <div
              v-for="(q, idx) in sortedQuestions"
              :key="q.id"
              class="rounded-card bg-base-200/60 p-3"
            >
              <div class="text-sm font-medium">
                <span>{{ idx + 1 }}. {{ q.title }}</span>
              </div>
              <p class="mt-1 text-sm text-primary">
                {{ formatAnswer(q) || t("post.embed.surveyNoAnswer") }}
              </p>
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                @click="dialogOpen = false"
              >
                {{ t("common.close") }}
              </button>
              <button
                v-if="!isExpired"
                type="button"
                class="btn btn-primary btn-sm"
                @click="editing = true"
              >
                {{ t("post.embed.surveyEdit") }}
              </button>
            </div>
          </div>

          <!-- Form: first answer, or an edit of the saved one -->
          <form v-else class="mt-4 space-y-4" @submit.prevent="handleSubmit">
            <div
              v-for="(q, idx) in sortedQuestions"
              :key="q.id"
              class="space-y-2 rounded-card bg-base-200/60 p-3"
            >
              <div class="text-sm font-medium">
                <span>{{ idx + 1 }}. {{ q.title }}</span>
                <span v-if="q.isRequired" class="ml-1 text-error">*</span>
              </div>
              <p v-if="q.description" class="text-xs text-base-content/60">
                {{ q.description }}
              </p>

              <!-- Single choice (type 0) or multiple choice (type 1) -->
              <div v-if="q.type === 0 || q.type === 1" class="space-y-1.5">
                <template v-if="sortedOptions(q).length > 0">
                  <label
                    v-for="opt in sortedOptions(q)"
                    :key="opt.id"
                    class="flex cursor-pointer items-start gap-2 rounded-lg p-1.5 text-sm hover:bg-base-300/50"
                    :class="{ 'cursor-not-allowed opacity-60': isOptionDisabled(q, opt.id) }"
                  >
                    <input
                      v-if="q.type === 1"
                      type="checkbox"
                      class="checkbox checkbox-sm checkbox-primary mt-0.5"
                      :checked="isOptionSelected(q.id, opt.id)"
                      :disabled="isOptionDisabled(q, opt.id)"
                      @change="toggleMultiOption(q.id, opt.id, q.maxSelections)"
                    />
                    <input
                      v-else
                      type="radio"
                      :name="`survey-q-${q.id}`"
                      class="radio radio-sm radio-primary mt-0.5"
                      :checked="answers[q.id] === opt.id"
                      @change="answers[q.id] = opt.id"
                    />
                    <span class="min-w-0 flex-1">
                      <span class="block">{{ opt.label }}</span>
                      <span v-if="opt.description" class="block text-xs text-base-content/60">
                        {{ opt.description }}
                      </span>
                    </span>
                  </label>
                  <p
                    v-if="q.type === 1 && q.maxSelections"
                    class="text-[11px] text-faint"
                  >
                    {{ selectedCount(q.id) }} / {{ q.maxSelections }}
                  </p>
                </template>
                <p v-else class="text-xs text-base-content/55">
                  {{ t("post.embed.surveyNoOptions") }}
                </p>
              </div>

              <!-- Yes / no (type 2) -->
              <div v-else-if="q.type === 2" class="flex gap-2">
                <button
                  type="button"
                  class="flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                  :class="
                    answers[q.id] === true
                      ? 'bg-primary/15 text-primary'
                      : 'bg-base-100 text-dim hover:text-base-content'
                  "
                  :aria-pressed="answers[q.id] === true"
                  @click="answers[q.id] = true"
                >
                  {{ t("post.embed.surveyYes") }}
                </button>
                <button
                  type="button"
                  class="flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                  :class="
                    answers[q.id] === false
                      ? 'bg-primary/15 text-primary'
                      : 'bg-base-100 text-dim hover:text-base-content'
                  "
                  :aria-pressed="answers[q.id] === false"
                  @click="answers[q.id] = false"
                >
                  {{ t("post.embed.surveyNo") }}
                </button>
              </div>

              <!-- Rating (type 3) -->
              <div v-else-if="q.type === 3" class="space-y-2">
                <div class="flex flex-wrap items-center gap-1.5" role="group">
                  <button
                    v-for="value in ratingValues(q)"
                    :key="value"
                    type="button"
                    class="grid place-items-center rounded-lg transition-colors"
                    :class="
                      ratingUsesStars(q)
                        ? 'h-9 w-9'
                        : 'h-9 min-w-9 px-2 text-sm font-semibold'
                    "
                    :aria-label="t('post.embed.surveyRatingHint', { value, max: q.maxValue ?? 5 })"
                    :aria-pressed="answers[q.id] === value"
                    @click="answers[q.id] = value"
                  >
                    <IconStar
                      v-if="ratingUsesStars(q)"
                      class="h-6 w-6"
                      :class="
                        Number(answers[q.id] ?? 0) >= value
                          ? 'fill-warning text-warning'
                          : 'text-base-content/30'
                      "
                    />
                    <span
                      v-else
                      :class="
                        answers[q.id] === value
                          ? 'text-primary'
                          : 'text-dim'
                      "
                    >
                      {{ value }}
                    </span>
                  </button>
                </div>
                <p v-if="answers[q.id] !== undefined" class="text-[11px] text-faint">
                  {{
                    t("post.embed.surveyRatingHint", {
                      value: answers[q.id],
                      max: ratingMax(q),
                    })
                  }}
                </p>
              </div>

              <!-- Free text (type 4) -->
              <textarea
                v-else-if="q.type === 4"
                v-model="answers[q.id]"
                :rows="3"
                class="textarea textarea-bordered w-full text-sm"
                :placeholder="t('post.embed.surveyFreeTextHint')"
                :maxlength="q.maxLength ?? undefined"
              />

              <!-- Unknown future type: a plain field still records an answer -->
              <input
                v-else
                v-model="answers[q.id]"
                type="text"
                class="input input-bordered input-sm w-full"
                :maxlength="q.maxLength ?? undefined"
              />
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
              <span v-if="sortedQuestions.length > 1" class="text-xs text-faint">
                {{
                  t("post.embed.surveyProgress", {
                    answered: answeredCount,
                    total: sortedQuestions.length,
                  })
                }}
              </span>
              <span v-else />

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="btn btn-ghost btn-sm"
                  @click="cancelForm"
                >
                  {{ hasAnswered ? t("common.cancel") : t("common.close") }}
                </button>
                <button
                  v-if="!isExpired"
                  type="submit"
                  class="btn btn-primary btn-sm"
                  :disabled="!canSubmit"
                  :title="canSubmit ? undefined : t('post.embed.surveyRequiredHint')"
                >
                  <IconLoader v-if="submitting" class="h-4 w-4 animate-spin" />
                  {{ t("post.embed.surveySubmit") }}
                </button>
              </div>
            </div>
          </form>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  </div>
</template>

<script setup lang="ts">
import type { SurveyQuestion, SurveyWithStats } from "~/types/post";
import { fetchSurvey, submitSurveyAnswer } from "~/utils/api";
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";
import {
  IconCheckCircle2,
  IconChevronRight,
  IconClipboardList,
  IconClock,
  IconLoader,
  IconStar,
} from "#components";

const props = withDefaults(
  defineProps<{
    surveyId?: string | null;
    interactive?: boolean;
  }>(),
  {
    surveyId: null,
    interactive: true,
  },
);

const { t } = useI18n();
const { $toast } = useNuxtApp();

const survey = ref<SurveyWithStats | null>(null);
const loading = ref(false);
const error = ref(false);
const dialogOpen = ref(false);
const editing = ref(false);
const submitting = ref(false);
const answers = reactive<Record<string, unknown>>({});

const hasAnswered = computed(
  () =>
    Boolean(survey.value?.userAnswer?.answer) &&
    Object.keys(survey.value!.userAnswer!.answer).length > 0,
);

const isExpired = computed(() => {
  const endedAt = survey.value?.endedAt;
  return Boolean(endedAt) && new Date(endedAt!).getTime() < Date.now();
});

const sortedQuestions = computed(() =>
  [...(survey.value?.questions ?? [])].sort((a, b) => a.order - b.order),
);

function resetAnswers() {
  for (const key of Object.keys(answers)) {
    Reflect.deleteProperty(answers, key);
  }
}

async function load() {
  if (!props.surveyId) return;
  loading.value = true;
  error.value = false;
  try {
    const data = await fetchSurvey(props.surveyId);
    survey.value = data;
    resetAnswers();
    if (data.userAnswer?.answer) Object.assign(answers, data.userAnswer.answer);
    editing.value = false;
  } catch {
    error.value = true;
    survey.value = null;
  } finally {
    loading.value = false;
  }
}

onMounted(load);
watch(() => props.surveyId, load);

function openSurvey() {
  dialogOpen.value = true;
  editing.value = false;
  resetAnswers();
  if (survey.value?.userAnswer?.answer) {
    Object.assign(answers, survey.value.userAnswer.answer);
  }
}

function cancelForm() {
  if (hasAnswered.value) {
    editing.value = false;
    if (survey.value?.userAnswer?.answer) {
      resetAnswers();
      Object.assign(answers, survey.value.userAnswer.answer);
    }
    return;
  }
  dialogOpen.value = false;
}

function sortedOptions(question: SurveyQuestion) {
  return [...(question.options ?? [])].sort((a, b) => a.order - b.order);
}

function isOptionSelected(questionId: string, optionId: string): boolean {
  const val = answers[questionId];
  return Array.isArray(val) && val.includes(optionId);
}

function selectedCount(questionId: string): number {
  const val = answers[questionId];
  return Array.isArray(val) ? val.length : 0;
}

function isOptionDisabled(question: SurveyQuestion, optionId: string): boolean {
  if (question.type !== 1 || !question.maxSelections) return false;
  if (isOptionSelected(question.id, optionId)) return false;
  return selectedCount(question.id) >= question.maxSelections;
}

function toggleMultiOption(
  questionId: string,
  optionId: string,
  maxSelections?: number | null,
) {
  const current = Array.isArray(answers[questionId])
    ? ([...answers[questionId]] as string[])
    : [];
  const idx = current.indexOf(optionId);
  if (idx >= 0) {
    current.splice(idx, 1);
  } else {
    if (maxSelections && current.length >= maxSelections) return;
    current.push(optionId);
  }
  answers[questionId] = current;
}

function ratingMin(question: SurveyQuestion): number {
  return Math.trunc(question.minValue ?? 1);
}

function ratingMax(question: SurveyQuestion): number {
  return Math.trunc(question.maxValue ?? 5);
}

function ratingValues(question: SurveyQuestion): number[] {
  const min = ratingMin(question);
  const max = ratingMax(question);
  const count = Math.min(Math.max(max - min + 1, 1), 20);
  return Array.from({ length: count }, (_, index) => min + index);
}

function ratingUsesStars(question: SurveyQuestion): boolean {
  return ratingValues(question).length <= 5;
}

function isQuestionAnswered(question: SurveyQuestion): boolean {
  const value = answers[question.id];
  switch (question.type) {
    case 0:
      return typeof value === "string" && value.trim() !== "";
    case 1:
      return Array.isArray(value) && value.length > 0;
    case 2:
      return typeof value === "boolean";
    case 3:
      return typeof value === "number" && Number.isFinite(value);
    case 4:
      return typeof value === "string" && value.trim() !== "";
    default:
      return value !== undefined && value !== null && String(value).trim() !== "";
  }
}

const answeredCount = computed(
  () => sortedQuestions.value.filter(isQuestionAnswered).length,
);

const canSubmit = computed(
  () =>
    !submitting.value &&
    !isExpired.value &&
    sortedQuestions.value.every(
      (question) => !question.isRequired || isQuestionAnswered(question),
    ),
);

function formatAnswer(question: SurveyQuestion): string {
  const value = answers[question.id];
  const options = sortedOptions(question);
  switch (question.type) {
    case 0:
      return options.find((option) => option.id === value)?.label ?? "";
    case 1:
      if (!Array.isArray(value)) return "";
      return options
        .filter((option) => value.includes(option.id))
        .map((option) => option.label)
        .join(", ");
    case 2:
      if (value === true) return t("post.embed.surveyYes");
      if (value === false) return t("post.embed.surveyNo");
      return "";
    case 3:
      return typeof value === "number"
        ? t("post.embed.surveyRatingHint", {
            value,
            max: ratingMax(question),
          })
        : "";
    case 4:
      return typeof value === "string" ? value.trim() : "";
    default:
      return value === undefined || value === null ? "" : String(value);
  }
}

async function handleSubmit() {
  if (!props.surveyId || submitting.value) return;
  submitting.value = true;
  try {
    await submitSurveyAnswer(props.surveyId, { ...answers });
    $toast.success(t("post.embed.surveySubmitted"));
    dialogOpen.value = false;
    editing.value = false;
    await load();
  } catch (caught) {
    const message =
      caught instanceof Error && caught.message
        ? caught.message
        : t("post.embed.surveySubmitFailed");
    $toast.error(message);
  } finally {
    submitting.value = false;
  }
}
</script>
