// Request-level helpers shared by all legacy route handlers.

import { getQuery, getRequestHost, getRequestProtocol, type H3Event } from "h3"
import {
  LEGACY_BASE,
  legacyLocale,
  setLocaleCookie,
  setNoImagesCookie,
  type LegacyLocale,
} from "./legacy"

const HOST_MAIN = "solian.app"

export interface LegacyRequest {
  event: H3Event
  locale: LegacyLocale
  /** Path prefix for legacy links. */
  base: string
  /** Path of the current request (for form actions / pagination). */
  here: string
  /** Modern-site URL matching the current page (canonical + switch links). */
  modern: string
}

/**
 * Bootstrap per-request legacy context. Handles the ?lang=en|zh locale
 * switch: sets the i18n_locale cookie and 302-redirects to the same path
 * without the query string (pure no-JS flow).
 */
export function beginLegacy(event: H3Event, modernPath: string): LegacyRequest {
  const base = LEGACY_BASE
  const locale = legacyLocale(event)

  const q = getQuery(event)
  const lang = typeof q.lang === "string" ? q.lang : ""
  const img = typeof q.img === "string" ? q.img : ""
  if (lang === "en" || lang === "zh") {
    // Redirect with the cookie attached directly (the event's own response
    // headers are bypassed when a Response is thrown in nitro).
    const cookie = setLocaleCookie(lang)
    const clean = reqPath(event).split("?")[0]
    const target = `${getRequestProtocol(event)}://${getRequestHost(event)}${clean}`
    throw new Response(null, {
      status: 302,
      headers: {
        Location: target,
        "Cache-Control": "no-store",
        "Set-Cookie": cookie,
      },
    })
  }
  if (img === "0" || img === "1") {
    // Bandwidth toggle: legacy_noimg=1 hides all images; =0 restores them.
    const cookie = setNoImagesCookie(img === "1")
    const clean = reqPath(event).split("?")[0]
    const target = `${getRequestProtocol(event)}://${getRequestHost(event)}${clean}`
    throw new Response(null, {
      status: 302,
      headers: {
        Location: target,
        "Cache-Control": "no-store",
        "Set-Cookie": cookie,
      },
    })
  }

  return { event, locale, base, here: reqPath(event), modern: modernPath }
}

function reqPath(event: H3Event): string {
  return event.path || "/"
}

export function modernUrl(path: string): string {
  return `https://${HOST_MAIN}${path}`
}

// ---------------------------------------------------------------------------
// Query / body helpers
// ---------------------------------------------------------------------------

export function qInt(event: H3Event, key: string, fallback: number): number {
  const v = queryRaw(event, key)
  const n = parseInt(v, 10)
  return Number.isFinite(n) && n >= 1 ? n : fallback
}

export function qStr(event: H3Event, key: string, fallback = ""): string {
  const v = queryRaw(event, key)
  return v || fallback
}

function queryRaw(event: H3Event, key: string): string {
  const v = getQuery(event)[key]
  if (v === undefined || v === null) return ""
  return Array.isArray(v) ? String(v[0] ?? "") : String(v)
}
