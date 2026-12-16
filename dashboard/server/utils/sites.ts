import defaults from '../../sites.default.json'

export type Site = { key: string, name: string, folder: string, liveUrl: string, stagingUrl: string, color: string }

export function getSites(): Site[] {
  const raw = useRuntimeConfig().dashboardSites
  if (raw) {
    try { return JSON.parse(raw) as Site[] }
    catch { throw createError({ statusCode: 500, statusMessage: 'NUXT_DASHBOARD_SITES is not valid JSON' }) }
  }
  return defaults
}
