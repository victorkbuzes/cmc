// Every dashboard API needs a login, except the login routes themselves.
export default defineEventHandler(async (event) => {
  const path = event.path || ''
  if (!path.startsWith('/api/')) return
  if (path.startsWith('/api/auth/') || path.startsWith('/api/_auth/')) return
  await requireUserSession(event)
})
