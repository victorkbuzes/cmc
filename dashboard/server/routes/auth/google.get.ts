// "Sign in with Google". Only emails listed in NUXT_DASHBOARD_EDITORS / _PUBLISHERS get in.
export default defineOAuthGoogleEventHandler({
  config: { scope: ['email', 'profile'] },
  async onSuccess(event, { user }) {
    const role = user.email_verified ? roleForEmail(user.email) : null
    if (!role) return sendRedirect(event, '/login?error=not-allowed')
    await setUserSession(event, { user: { name: user.name || user.email, email: user.email, role } })
    return sendRedirect(event, '/')
  },
  onError(event) {
    return sendRedirect(event, '/login?error=google')
  },
})
