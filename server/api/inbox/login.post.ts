import { timingSafeEqual } from 'node:crypto'

export default defineEventHandler(async (event) => {
  rateLimit(event, 10, 15 * 60_000)
  const { name, password } = await readBody<{ name?: string, password?: string }>(event)
  const expected = useRuntimeConfig().inboxPassword
  if (!expected) throw createError({ statusCode: 503, statusMessage: 'Inbox password not configured (NUXT_INBOX_PASSWORD)' })
  const a = Buffer.from(String(password || ''))
  const b = Buffer.from(expected)
  if (!name?.trim() || a.length !== b.length || !timingSafeEqual(a, b))
    throw createError({ statusCode: 401, statusMessage: 'Wrong name or password' })
  await setUserSession(event, { user: { name: name.trim().slice(0, 60) }, loggedInAt: Date.now() })
  return { ok: true }
})
