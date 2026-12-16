// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/content', 'nuxt-studio', 'nuxt-auth-utils'],

  // Off so the Nuxt DevTools button doesn't sit on top of the Studio button (bottom-left)
  devtools: { enabled: false },

  // Server-rendered: Google, WhatsApp and Facebook receive the full page, not an empty shell.
  ssr: true,

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      link: [
        { rel: 'icon', type: 'image/png', href: '/joywo/favicon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap' },
      ],
    },
  },

  css: ['~/assets/main.css'],

  // ── Nuxt Studio: the visual editor at joywo.org/editor
  // Owner/repo/branch can be overridden per deployment with
  // NUXT_PUBLIC_STUDIO_REPOSITORY_OWNER / _REPO / _BRANCH
  // (staging deploy → branch "staging", live deploy → branch "main").
  studio: {
    route: '/editor',
    repository: {
      provider: 'github',
      owner: process.env.STUDIO_REPOSITORY_OWNER || 'victorkbuzes',
      repo: process.env.STUDIO_REPOSITORY_REPO || 'cmc',
      branch: process.env.STUDIO_REPOSITORY_BRANCH || 'main',
    },
    git: { commit: { messagePrefix: '[website]' } },
  },

  runtimeConfig: {
    mongodbUri: '', // NUXT_MONGODB_URI
    inboxPassword: '', // NUXT_INBOX_PASSWORD — password for /inbox
    public: {
      siteUrl: 'https://joywo.org', // NUXT_PUBLIC_SITE_URL
      isStaging: false, // NUXT_PUBLIC_IS_STAGING=true on staging.joywo.org
    },
  },

  routeRules: {
    // Old addresses from the previous site
    '/about-us': { redirect: { to: '/about', statusCode: 301 } },
    '/join': { redirect: { to: '/how-to-join', statusCode: 301 } },
    '/participate': { redirect: { to: '/how-to-join', statusCode: 301 } },
    '/who-we-are': { redirect: { to: '/about', statusCode: 301 } },
    '/inbox/**': { ssr: false, headers: { 'X-Robots-Tag': 'noindex' } },
    '/inbox': { ssr: false, headers: { 'X-Robots-Tag': 'noindex' } },
  },
})
