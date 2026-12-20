import type { Realm, RealmMember } from "~/types/realm";
import {
  acceptRealmInvite,
  ApiError,
  getMyRealmMembership,
  joinRealm,
} from "~/utils/api";

/**
 * Shared realm membership state and join action used across realm overview,
 * members, chat preview, and invite pages.
 */
export function useRealmMembership(realmSlug: Ref<string>) {
  const auth = useAuth();
  const toast = useAppToast();
  const { t } = useI18n();

  const membership = ref<RealmMember | null>(null);
  const isMember = ref(false);
  const isChecking = ref(false);
  const isJoining = ref(false);

  async function refresh() {
    const slug = realmSlug.value;
    if (!slug || !auth.isAuthenticated.value) {
      membership.value = null;
      isMember.value = false;
      return null;
    }
    isChecking.value = true;
    try {
      const data = await getMyRealmMembership(slug);
      membership.value = data;
      isMember.value = !!data;
      return data;
    } catch {
      membership.value = null;
      isMember.value = false;
      return null;
    } finally {
      isChecking.value = false;
    }
  }

  /**
   * Join the realm. Handles 409 (already a member) as success and falls back
   * to accepting a pending invite for private realms when needed.
   */
  async function join(realm?: Realm | null, options?: { silent?: boolean }): Promise<boolean> {
    const slug = realm?.slug || realmSlug.value;
    if (!slug || isJoining.value) return false;
    if (isMember.value) return true;

    isJoining.value = true;
    try {
      try {
        await joinRealm(slug);
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          // Already a member — treat as success.
        } else if (err instanceof ApiError && err.status === 403 && realm && !realm.isPublic) {
          // Private realm: try accepting a pending invitation.
          await acceptRealmInvite(slug);
        } else {
          throw err;
        }
      }

      await refresh();
      isMember.value = true;
      if (!options?.silent) {
        toast.success(t("realms.joined"));
      }
      return true;
    } catch (err) {
      if (!options?.silent) {
        toast.error(
          err instanceof Error ? err.message : t("realms.failedToJoinRealm"),
        );
      }
      throw err;
    } finally {
      isJoining.value = false;
    }
  }

  return {
    membership,
    isMember,
    isChecking,
    isJoining,
    refresh,
    join,
  };
}
