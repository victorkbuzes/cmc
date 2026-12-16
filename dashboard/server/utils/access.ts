import type { H3Event } from 'h3'

const list = (s: string) => s.split(',').map(x => x.trim().toLowerCase()).filter(Boolean)

export type Role = 'editor' | 'publisher'

/** Role for a Google email, or null if the email is not allowed in. */
export function roleForEmail(email: string): Role | null {
  const c = useRuntimeConfig()
  const e = email.toLowerCase()
  if (list(c.dashboardPublishers).includes(e)) return 'publisher'
  if (list(c.dashboardEditors).includes(e)) return 'editor'
  return null
}

export async function requireRole(event: H3Event, role: Role) {
  const session = await requireUserSession(event)
  if (role === 'publisher' && session.user.role !== 'publisher')
    throw createError({ statusCode: 403, statusMessage: 'Only publishers can do this' })
  return session
}
