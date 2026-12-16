// Which login buttons to show on the login page.
export default defineEventHandler(() => {
  const c = useRuntimeConfig()
  const devLogin = import.meta.dev && !c.dashboardPassword
  return { google: !!c.oauth.google.clientId, password: !!c.dashboardPassword || devLogin, devLogin }
})
