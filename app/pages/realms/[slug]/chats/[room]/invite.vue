<template>
  <RealmInviteCard
    mode="chat"
    :realm="realm"
    :room="room"
    :member-count="memberCount"
    :sample-members="sampleMembers"
    :recent-messages="recentMessages"
    :message-count="messageCount"
    :is-loading="isLoading"
    :not-found="notFound"
    :load-error="loadError"
    :join-error="joinError"
    :is-checking-membership="isCheckingMembership"
    :is-joining="isJoining"
    :is-realm-member="isRealmMember"
    :is-chat-member="isChatMember"
    :destination-path="destinationPath"
    :invite-path="invitePath"
    @join="handleJoin"
  />
</template>

<script setup lang="ts">
import type { Realm, RealmMember } from "~/types/realm";
import type { ChatRoom, ChatMessage } from "~/types/chat";
import { INTERNAL_CHAT_MESSAGE_TYPES } from "~/types/chat";
import {
  fetchRealm,
  fetchRealmMembers,
  fetchChatRoom,
  fetchPublicChatRoomBySlug,
  fetchChatMessages,
  joinChatRoom,
  ApiError,
} from "~/utils/api";
import { getFileUrl } from "~/utils/files";

definePageMeta({ layout: false });

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const auth = useAuth();
const toast = useAppToast();

const realmSlug = computed(() => route.params.slug as string);
const roomParam = computed(() => route.params.room as string);

const destinationPath = computed(
  () =>
    `/realms/${encodeURIComponent(realmSlug.value)}/chats/${encodeURIComponent(roomParam.value)}`,
);
const invitePath = computed(() => `${destinationPath.value}/invite`);

const realm = ref<Realm | null>(null);
const room = ref<ChatRoom | null>(null);
const memberCount = ref(0);
const sampleMembers = ref<RealmMember[]>([]);
const recentMessages = ref<ChatMessage[]>([]);
const messageCount = ref(0);
const isLoading = ref(true);
const notFound = ref(false);
const loadError = ref<string | null>(null);
const joinError = ref<string | null>(null);
const isJoining = ref(false);
const isChatMember = ref(false);
const autoJoinAttempted = ref(false);

const {
  isMember: isRealmMember,
  isChecking: isCheckingMembership,
  refresh: refreshRealmMembership,
  join: joinRealmAction,
} = useRealmMembership(realmSlug);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const seoTitle = computed(() => {
  if (room.value && realm.value) {
    const chatName = room.value.name || room.value.slug || t("realms.publicChat");
    return t("realms.inviteChatSeoTitle", { chat: chatName, realm: realm.value.name });
  }
  return t("realms.inviteSeoTitle");
});

const seoDescription = computed(
  () =>
    room.value?.description ||
    realm.value?.description ||
    t("realms.inviteChatSeoDescription"),
);

defineOgImage("UniOgImage", {
  title: seoTitle,
  description: seoDescription,
  iconImage: computed(() => {
    const pic = room.value?.picture || realm.value?.picture;
    return pic ? getFileUrl(pic.id) ?? undefined : undefined;
  }),
});

useSolarSeo({
  title: seoTitle,
  description: seoDescription,
});

function detectChatMembership(roomData: ChatRoom | null) {
  const userId = auth.user.value?.id;
  if (!roomData || !userId || !roomData.members) {
    isChatMember.value = false;
    return;
  }
  isChatMember.value = roomData.members.some((m) => m.accountId === userId);
}

/**
 * One-click join for both the realm (if not yet a member) and the chat room.
 */
async function handleJoin() {
  if (!realm.value || !room.value || isJoining.value) return;
  isJoining.value = true;
  joinError.value = null;

  try {
    if (!isRealmMember.value) {
      await joinRealmAction(realm.value, { silent: true });
    }

    if (!isChatMember.value) {
      try {
        await joinChatRoom(room.value.id);
      } catch (err) {
        if (!(err instanceof ApiError && err.status === 409)) {
          throw err;
        }
      }
      isChatMember.value = true;
    }

    toast.success(t("realms.joinedChat"));
    await navigateTo(destinationPath.value);
  } catch (err) {
    joinError.value =
      err instanceof Error ? err.message : t("realms.chatJoinError");
  } finally {
    isJoining.value = false;
  }
}

async function maybeAutoJoin() {
  if (
    autoJoinAttempted.value ||
    route.query.autoJoin !== "1" ||
    !auth.isAuthenticated.value ||
    !realm.value ||
    !room.value
  ) {
    return;
  }
  autoJoinAttempted.value = true;
  const { autoJoin: _omit, ...restQuery } = route.query;
  void router.replace({ query: restQuery });

  if (isRealmMember.value && isChatMember.value) {
    await navigateTo(destinationPath.value);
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
    const [realmData, membersRes, roomData] = await Promise.all([
      fetchRealm(realmSlug.value),
      fetchRealmMembers(realmSlug.value, 5, 0).catch(() => ({
        members: [],
        total: 0,
      })),
      UUID_RE.test(roomParam.value)
        ? fetchChatRoom(roomParam.value)
        : fetchPublicChatRoomBySlug(realmSlug.value, roomParam.value),
    ]);

    realm.value = realmData;
    memberCount.value = membersRes.total;
    sampleMembers.value = membersRes.members;

    if (!roomData) {
      notFound.value = true;
      return;
    }
    room.value = roomData;
    detectChatMembership(roomData);

    const [messagesRes] = await Promise.all([
      fetchChatMessages(roomData.id, 6, 0).catch(() => ({
        messages: [],
        total: 0,
      })),
      refreshRealmMembership(),
    ]);

    messageCount.value = messagesRes.total;
    recentMessages.value = messagesRes.messages
      .filter(
        (m) =>
          !m.deletedAt &&
          !INTERNAL_CHAT_MESSAGE_TYPES.has(m.type) &&
          (m.content?.trim() || m.isEncrypted),
      )
      .slice(0, 2)
      .reverse();

    await maybeAutoJoin();
  } catch (err) {
    if (
      (err instanceof ApiError && (err.status === 404 || err.status === 403)) ||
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
watch([realmSlug, roomParam], () => {
  autoJoinAttempted.value = false;
  loadInvite();
});
watch(
  () => auth.isAuthenticated.value,
  async (loggedIn) => {
    if (loggedIn && realm.value && room.value) {
      detectChatMembership(room.value);
      await refreshRealmMembership();
      await maybeAutoJoin();
    }
  },
);
</script>
