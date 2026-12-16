import defaults from '../../sites.default.json'

export type Site = { key: string, name: string, folder: string, liveUrl: string, stagingUrl: string, color: string, editUrl: string }

// When running on your own computer (npm run dev), the buttons point at the local sites.
const LOCAL_PORTS: Record<string, number> = { 'joywo': 3000, 'site-2': 3002, 'site-3': 3003 }

export function getSites(): Site[] {
  const raw = useRuntimeConfig().dashboardSites
  let sites: Omit<Site, 'editUrl'>[] = defaults
  if (raw) {
    try { sites = JSON.parse(raw) }
    catch { throw createError({ statusCode: 500, statusMessage: 'NUXT_DASHBOARD_SITES is not valid JSON' }) }
  }
  else if (import.meta.dev) {
    sites = defaults.map((s) => {
      const local = `http://localhost:${LOCAL_PORTS[s.key] || 3000}`
      return { ...s, liveUrl: local, stagingUrl: local }
    })
  }
  // On a deployed staging site the editor lives at /editor (Google sign-in).
  // Locally it opens from the button in the bottom-left corner of any page.
  const local = (u: string) => /^http:\/\/localhost/.test(u)
  return sites.map(s => ({ ...s, editUrl: local(s.stagingUrl) ? s.stagingUrl : `${s.stagingUrl}/editor` }))
}
