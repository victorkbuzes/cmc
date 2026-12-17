import { queryCollection } from '@nuxt/content/server'

export default defineEventHandler(async (event) => {
  const base = useRuntimeConfig().public.siteUrl.replace(/\/$/, '')
  const [programmes, news] = await Promise.all([
    queryCollection(event, 'programmes').where('published', '=', true).all(),
    queryCollection(event, 'news').all(),
  ])
  // Pages every site has, plus this site's own menu and main button (e.g. JoyWo's /how-to-join)
  const site = useAppConfig().site
  const own = [...(site.nav || []).map((l: { to: string }) => l.to), site.cta.to].filter(to => to.startsWith('/'))
  const urls = [...new Set([
    '/', '/about', '/projects', '/news', '/stories', '/contact', '/privacy', ...own,
    ...programmes.map(p => `/projects/${p.slug}`),
    ...news.map(n => n.path),
  ])]
  setHeader(event, 'Content-Type', 'application/xml')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${base}${u}</loc></url>`).join('\n')}\n</urlset>\n`
})
