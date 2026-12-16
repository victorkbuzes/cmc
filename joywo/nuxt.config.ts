// joywo.org: Joyful Women Organization
export default defineNuxtConfig({
  extends: ['../base'],

  runtimeConfig: {
    public: {
      siteKey: 'joywo', // tags this site's form entries in the shared inbox
      siteUrl: 'https://joywo.org', // NUXT_PUBLIC_SITE_URL overrides (e.g. staging)
    },
  },

  // Studio edits only this folder of the repository
  studio: { repository: { rootDir: 'joywo' } },

  routeRules: {
    // Old addresses from the previous joywo.org
    '/about-us': { redirect: { to: '/about', statusCode: 301 } },
    '/join': { redirect: { to: '/how-to-join', statusCode: 301 } },
    '/participate': { redirect: { to: '/how-to-join', statusCode: 301 } },
    '/who-we-are': { redirect: { to: '/about', statusCode: 301 } },
  },
})
