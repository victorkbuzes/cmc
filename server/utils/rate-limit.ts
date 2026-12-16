import type { H3Event } from 'h3'

// Simple per-IP limit for public forms (5 per 10 minutes). Good enough for one server;
// behind several servers use the host's rate limiting or Cloudflare instead.
const hits = new Map<string, number[]>()

export function rateLimit(event: H3Event, max = 5, windowMs = 10 * 60_000) {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter(t => now - t < windowMs)
  if (recent.length >= max) throw createError({ statusCode: 429, statusMessage: 'Too many submissions. Please try again later.' })
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return ip
}
