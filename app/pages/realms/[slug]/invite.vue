<template>
  <RealmInviteCard
    mode="realm"
    :realm="realm"
    :member-count="memberCount"
    :sample-members="sampleMembers"
    :is-loading="isLoading"
    :not-found="notFound"
    :load-error="loadError"
    :join-error="joinError"
    :is-checking-membership="isCheckingMembership"
    :is-joining="isJoining"
    :is-realm-member="isMember"
    :destination-path="`/realms/${realmSlug}`"
    :invite-path="`/realms/${realmSlug}/invite`"
    @join="handleJoin"
  />
</template>

<script setup lang="ts">
import type { Realm, RealmMember } from "~/types/realm";
import { fetchRealm, fetchRealmMembers, ApiError } from "~/utils/api";
import { getFileUrl } from "~/utils/files";

definePageMeta({ layout: false });

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const auth = useAuth();

const realmSlug = computed(() => route.params.slug as string);

const realm = ref<Realm | null>(null);
const memberCount = ref(0);
const sampleMembers = ref<RealmMember[]>([]);
const isLoading = ref(true);
const notFound = ref(false);
const loadError = ref<string | null>(null);
const joinError = ref<string | null>(null);
const autoJoinAttempted = ref(false);

const {
  isMember,
  isChecking: isCheckingMembership,
  isJoining,
  refresh: refreshMembership,
  join: joinRealmAction,
} = useRealmMembership(realmSlug);

const seoTitle = computed(() =>
  realm.value
    ? t("realms.inviteJoinRealmBtn", { realm: realm.value.name })
    : t("realms.inviteSeoTitle"),
);

const seoDescription = computed(
  () => realm.value?.description || t("realms.inviteSeoDescription"),
);

defineOgImage("UniOgImage", {
  title: seoTitle,
  description: seoDescription,
  iconImage: computed(() =>
    realm.value?.picture
      ? getFileUrl(realm.value.picture.id) ?? undefined
      : undefined,
  ),
});

useSolarSeo({
  title: seoTitle,
  description: seoDescription,
});

async function handleJoin() {
  if (!realm.value || isJoining.value) return;
  joinError.value = null;
  try {
    await joinRealmAction(realm.value);
    await navigateTo(`/realms/${realm.value.slug}`);
  } catch (err) {
    joinError.value =
      err instanceof Error ? err.message : t("realms.failedToJoinRealm");
  }
}

async function maybeAutoJoin() {
  if (
    autoJoinAttempted.value ||
    route.query.autoJoin !== "1" ||
    !auth.isAuthenticated.value ||
    !realm.value
  ) {
    return;
  }
  autoJoinAttempted.value = true;
  // Clean up query flag so refreshing doesn't re-trigger
  const { autoJoin: _omit, ...restQuery } = route.query;
  void router.replace({ query: restQuery });

  if (isMember.value) {
    await navigateTo(`/realms/${realm.value.slug}`);
    return;
  }
  await handleJoin();
}

async function loadInvite() {
  isLoading.value = true;
  notFound.value = false;
  loadError.value = null;
  joinError.value = null;

  try {
    const [realmData, membersRes] = await Promise.all([
      fetchRealm(realmSlug.value),
      fetchRealmMembers(realmSlug.value, 5, 0).catch(() => ({
        members: [],
        total: 0,
      })),
    ]);
    realm.value = realmData;
    memberCount.value = membersRes.total;
    sampleMembers.value = membersRes.members;

    await refreshMembership();
    await maybeAutoJoin();
  } catch (err) {
    if (
      (err instanceof ApiError && err.status === 404) ||
      (err instanceof Error && err.message.includes("404"))
    ) {
      notFound.value = true;
    } else {
      loadError.value =
        err instanceof Error ? err.message : t("realms.failedToLoadInvite");
    }
  } finally {
    isLoading.value = false;
  }
}

onMounted(loadInvite);
watch(realmSlug, () => {
  autoJoinAttempted.value = false;
  loadInvite();
});
watch(
  () => auth.isAuthenticated.value,
  async (loggedIn) => {
    if (loggedIn && realm.value) {
      await refreshMembership();
      await maybeAutoJoin();
    }
  },
);
</script>
