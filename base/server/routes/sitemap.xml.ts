import { queryCollection } from '@nuxt/content/server'

export default defineEventHandler(async (event) => {
  const base = useRuntimeConfig().public.siteUrl.replace(/\/$/, '')
  const [programmes, news, pages, settings] = await Promise.all([
    queryCollection(event, 'programmes').where('published', '=', true).all(),
    queryCollection(event, 'news').all(),
    queryCollection(event, 'pages').all(),
    queryCollection(event, 'settings').first(),
  ])
  // Pages every site has, plus this site's own menu and main button (e.g. JoyWo's /how-to-join)
  const site = useAppConfig().site
  const menu = settings?.menu?.length ? settings.menu : (site.nav || [])
  const own = [...menu.map((l: { to: string }) => l.to), site.cta.to].filter(to => to.startsWith('/') && !to.startsWith('//'))
  // Pages made in the editor (drafts are left out)
  const editorPages = pages.filter(p => p.published !== false && p.path !== '/home').map(p => p.path)
  const urls = [...new Set([
    '/', '/projects', '/news', '/stories', '/contact', ...editorPages, ...own,
    ...programmes.map(p => `/projects/${p.stem.split('/').pop()}`),
    ...news.map(n => n.path),
  ])]
  setHeader(event, 'Content-Type', 'application/xml')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${base}${u}</loc></url>`).join('\n')}\n</urlset>\n`
})
