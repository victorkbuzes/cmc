// Staff dashboard (e.g. admin.joywo.org). The only place to edit, publish and read form entries.
// It is never public: every page and API needs a login.
export default defineNuxtConfig({
  extends: ['../core'],
  compatibilityDate: '2026-12-01',
  modules: ['nuxt-auth-utils'],
  devtools: { enabled: false },
  ssr: false, // a private tool: no need for Google to read it

  app: {
    head: {
      title: 'Websites dashboard',
      htmlAttrs: { lang: 'en' },
      meta: [{ name: 'robots', content: 'noindex, nofollow' }],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap' },
      ],
    },
  },
  css: ['~/assets/dashboard.css'],

  runtimeConfig: {
    // Login with Google (recommended). Callback URL: https://<dashboard>/auth/google
    // NUXT_OAUTH_GOOGLE_CLIENT_ID / NUXT_OAUTH_GOOGLE_CLIENT_SECRET
    oauth: { google: { clientId: '', clientSecret: '' } },
    // Who may log in (comma-separated emails). NUXT_DASHBOARD_EDITORS
    dashboardEditors: '',
    // Who may also publish to the live websites. NUXT_DASHBOARD_PUBLISHERS
    dashboardPublishers: '',
    // Optional username + password login for the administrator (e.g. before Google is set up).
    // NUXT_DASHBOARD_USERNAME (default "admin") and NUXT_DASHBOARD_PASSWORD. No password = turned off.
    dashboardUsername: 'admin',
    dashboardPassword: '',
    // Git host: to show changes waiting on staging and publish them to main.
    gitProvider: 'gitlab', // NUXT_GIT_PROVIDER: gitlab or github
    gitlabUrl: 'https://gitlab.com', // NUXT_GITLAB_URL
    gitRepo: 'victorkbuzes/cmc', // NUXT_GIT_REPO: GitLab project path (group/project)
    gitToken: '', // NUXT_GIT_TOKEN: GitLab project access token (Maintainer, api scope)
    // The websites, as JSON (see sites.default.json). NUXT_DASHBOARD_SITES overrides it.
    dashboardSites: '',
  },
})
