import { fileURLToPath } from 'node:url'

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// Shared base for every website in this repository (a Nuxt layer).
// Each site folder (joywo/, site-2/, site-3/) extends this with `extends: ['../base']`
// and only adds its own content, photos, colours and settings.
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
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap' },
      ],
    },
  },

  css: [here('./app/assets/main.css')],

  // ── Nuxt Studio: the visual editor at <site>/editor.
  // Each site sets repository.rootDir to its own folder so editors only see that site's content.
  // Branch per deployment: NUXT_PUBLIC_STUDIO_REPOSITORY_BRANCH (staging → "staging", live → "main").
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
    mongodbUri: '', // NUXT_MONGODB_URI (one database shared by all sites)
    inboxPassword: '', // NUXT_INBOX_PASSWORD
    public: {
      siteKey: 'site', // set by each site; tags form entries in the shared inbox
      siteUrl: 'https://example.org', // NUXT_PUBLIC_SITE_URL
      isStaging: false, // NUXT_PUBLIC_IS_STAGING=true on staging deployments
    },
  },

  routeRules: {
    '/inbox/**': { ssr: false, headers: { 'X-Robots-Tag': 'noindex' } },
    '/inbox': { ssr: false, headers: { 'X-Robots-Tag': 'noindex' } },
  },
})
