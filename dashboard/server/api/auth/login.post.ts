import { timingSafeEqual } from 'node:crypto'

const same = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

// Username + password login for the administrator.
//  · On your computer (npm run dev), if no password is set: username "admin", password "admin".
//  · Deployed: NUXT_DASHBOARD_USERNAME (default "admin") and NUXT_DASHBOARD_PASSWORD.
//    With no NUXT_DASHBOARD_PASSWORD, password login is off and staff use Google sign-in.
export default defineEventHandler(async (event) => {
  rateLimit(event, 10, 15 * 60_000)
  const { username, password } = await readBody<{ username?: string, password?: string }>(event)
  const c = useRuntimeConfig()
  const expectedPassword = c.dashboardPassword || (import.meta.dev ? 'admin' : '')
  if (!expectedPassword) throw createError({ statusCode: 403, statusMessage: 'Password login is turned off. Use Sign in with Google.' })
  const expectedUser = (c.dashboardUsername || 'admin').trim().toLowerCase()
  const userOk = same(String(username || '').trim().toLowerCase(), expectedUser)
  const passOk = same(String(password || ''), expectedPassword)
  if (!userOk || !passOk) throw createError({ statusCode: 401, statusMessage: 'Wrong username or password' })
  await setUserSession(event, { user: { name: c.dashboardUsername || 'admin', email: '', role: 'publisher' } })
  return { ok: true }
})
