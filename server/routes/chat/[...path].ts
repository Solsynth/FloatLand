// Legacy chat links shared by the Solian apps: `https://solian.app/chat/<scope>/<slug>`
// where `<scope>` is the realm slug (or the owner account name for account-owned
// rooms), plus old bookmarks like `/chat/<roomId>`. A room that belongs to a realm
// now has a web page at `/realms/<realm>/chats/<room>`; anything else has no web
// page and keeps the old fallback to the home page.

import { defineEventHandler, getRequestURL, sendRedirect, type H3Event } from "h3"

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface LegacyChatRoom {
  id?: string
  slug?: string | null
  realm?: { slug?: string | null } | null
}

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

async function resolveRoomDestination(
  event: H3Event,
  apiPath: string,
): Promise<string | null> {
  const config = useRuntimeConfig(event)
  try {
    const room = await $fetch<LegacyChatRoom>(
      `${config.public.apiBaseUrl}${apiPath}`,
      { retry: 0, timeout: 3000 },
    )
    const realmSlug = room.realm?.slug
    const roomRef = room.slug || room.id
    if (!realmSlug || !roomRef) return null
    return `/realms/${encodeURIComponent(realmSlug)}/chats/${encodeURIComponent(roomRef)}`
  } catch {
    return null
  }
}

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)
  const segments = url.pathname
    .split("/")
    .filter(Boolean)
    .slice(1)
    .map(decodeSegment)

  let destination: string | null = null
  if (segments.length === 1 && UUID_RE.test(segments[0] ?? "")) {
    destination = await resolveRoomDestination(
      event,
      `/messager/chat/${encodeURIComponent(segments[0] ?? "")}`,
    )
  } else if (segments.length === 2 && segments[0] && segments[1]) {
    destination = await resolveRoomDestination(
      event,
      `/messager/chat/public/${encodeURIComponent(segments[0])}/${encodeURIComponent(segments[1])}`,
    )
  }

  const target = destination
    ? `https://solian.app${destination}`
    : "https://solian.app"
  return sendRedirect(event, `${target}${url.search}`, 301)
})
