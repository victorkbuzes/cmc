// Which login buttons to show on the login page.
export default defineEventHandler(() => {
  const c = useRuntimeConfig()
  return { google: !!c.oauth.google.clientId, password: !!c.dashboardPassword }
})
