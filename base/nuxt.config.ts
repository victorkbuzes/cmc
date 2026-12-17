import { fileURLToPath } from 'node:url'
import { repairWrappedYaml } from './utils/repair-yaml'

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// The visual editor (Nuxt Studio) is only built in when ENABLE_EDITOR=true:
//  · on your computer with `npm run edit:joywo`
//  · on the private staging deployment that staff reach from the dashboard
// The public live websites are built without it, so they contain no editing code at all.
const studioOn = process.env.ENABLE_EDITOR === 'true'

// Shared base for every website in this repository (a Nuxt layer).
// Each site folder (joywo/, site-2/, site-3/) extends this with `extends: ['../base']`
// and only adds its own content, photos, colours and settings.
export default defineNuxtConfig({
  // Undo the editor's broken line-wrapping of long text before content is read (see utils/repair-yaml.ts)
  hooks: {
    'content:file:beforeParse'(ctx) {
      const f = ctx.file as { body?: string, extension?: string, id?: string }
      if (typeof f.body === 'string') f.body = repairWrappedYaml(f.body, f.extension || (f.id || '').slice((f.id || '').lastIndexOf('.')))
    },
  },

  extends: ['../core'],
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/content', ...(studioOn ? ['nuxt-studio'] : [])],

  // Off so the Nuxt DevTools button doesn't sit in the bottom-left corner
  devtools: { enabled: false },

  // Server-rendered: Google, WhatsApp and Facebook receive the full page, not an empty shell.
  ssr: true,

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
    },
  },

  // Montserrat is served from the site itself (no Google Fonts request), then Bootstrap, then our theme
  css: ['@fontsource-variable/montserrat/index.css', 'bootstrap/dist/css/bootstrap.min.css', here('./app/assets/main.css'), here('./app/assets/room.css')],

  // Nuxt Studio settings (used only when the editor is built in).
  // Each site sets repository.rootDir to its own folder so editors only see that site's content.
  // Branch: staging-<site> (set at build time by the Dockerfile / pipeline).
  ...(studioOn
    ? {
        studio: {
          route: '/editor',
          // Where edits are saved: GitLab by default, each site on its own branch "staging-<site>"
          // (the pipeline sets STUDIO_REPOSITORY_BRANCH when it builds each staging site).
          repository: {
            provider: (process.env.STUDIO_REPOSITORY_PROVIDER || 'gitlab') as 'gitlab' | 'github',
            owner: process.env.STUDIO_REPOSITORY_OWNER || 'victorkbuzes',
            repo: process.env.STUDIO_REPOSITORY_REPO || 'cmc',
            branch: process.env.STUDIO_REPOSITORY_BRANCH || 'staging-joywo',
            // Each site's editor only sees its own folder (set by the Dockerfile: the app name)
            rootDir: process.env.STUDIO_REPOSITORY_ROOT_DIR || '',
            ...(process.env.STUDIO_GITLAB_URL ? { instanceUrl: process.env.STUDIO_GITLAB_URL } : {}),
          },
          git: { commit: { messagePrefix: '[website]' } },
          // Only our page blocks appear in the editor's "insert block" list (not the header, footer…)
          editor: {
            components: {
              include: ['Hero', 'Numbers', 'TextImage', 'Cards', 'YoutubeVideo', 'Gallery', 'Faq', 'CallToAction', 'LatestNews', 'ProgrammesList', 'Steps', 'Timeline', 'Quote', 'ContactDetails', 'StoriesList', 'ContactForm', 'JoinForm'],
            },
          },
        },
      }
    : {}),

  runtimeConfig: {
    public: {
      siteKey: 'site', // set by each site; tags form entries in the shared inbox
      siteUrl: 'https://example.org', // NUXT_PUBLIC_SITE_URL
      isStaging: false, // NUXT_PUBLIC_IS_STAGING=true on staging deployments
    },
  },
})
