import { timingSafeEqual } from 'node:crypto'

// Password login: for an administrator, e.g. before Google sign-in is set up.
export default defineEventHandler(async (event) => {
  rateLimit(event, 10, 15 * 60_000)
  const { name, password } = await readBody<{ name?: string, password?: string }>(event)
  // On your own computer (npm run dev) with no password set, the password is "dev".
  const expected = useRuntimeConfig().dashboardPassword || (import.meta.dev ? 'dev' : '')
  if (!expected) throw createError({ statusCode: 403, statusMessage: 'Password login is turned off. Use Sign in with Google.' })
  const a = Buffer.from(String(password || ''))
  const b = Buffer.from(expected)
  if (!name?.trim() || a.length !== b.length || !timingSafeEqual(a, b))
    throw createError({ statusCode: 401, statusMessage: 'Wrong name or password' })
  await setUserSession(event, { user: { name: name.trim().slice(0, 60), email: '', role: 'publisher' } })
  return { ok: true }
})
