export default defineEventHandler((event) => {
  const { public: pub } = useRuntimeConfig()
  setHeader(event, 'Content-Type', 'text/plain')
  if (pub.isStaging) return 'User-agent: *\nDisallow: /\n'
  return `User-agent: *\nDisallow: /inbox\nDisallow: /editor\nDisallow: /api/\n\nSitemap: ${pub.siteUrl.replace(/\/$/, '')}/sitemap.xml\n`
})
