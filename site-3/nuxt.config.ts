// Site 3: rename this folder and the values below for the real website
export default defineNuxtConfig({
  extends: ['../base'],

  runtimeConfig: {
    public: {
      siteKey: 'site-3', // tags this site's form entries in the shared inbox
      siteUrl: 'https://site-3.example.org', // the site's real address
    },
  },

  // Studio edits only this folder of the repository
  studio: { repository: { rootDir: 'site-3' } },
})
