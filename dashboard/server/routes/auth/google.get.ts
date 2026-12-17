import type { H3Event } from 'h3'

// "Sign in with Google". Only emails listed in NUXT_DASHBOARD_EDITORS / _PUBLISHERS get in.
// (nuxt-auth-utils passes its own event type; it is the same request event underneath.)
export default defineOAuthGoogleEventHandler({
  config: { scope: ['email', 'profile'] },
  async onSuccess(e, { user }) {
    const event = e as unknown as H3Event
    const role = user.email_verified ? roleForEmail(user.email) : null
    if (!role) return sendRedirect(event, '/login?error=not-allowed')
    await setUserSession(event, { user: { name: user.name || user.email, email: user.email, role } })
    return sendRedirect(event, '/')
  },
  onError(e) {
    return sendRedirect(e as unknown as H3Event, '/login?error=google')
  },
})
