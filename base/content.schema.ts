import { defineCollection, defineContentConfig, property } from '@nuxt/content'
import { z } from 'zod'

// Shared content model for every site. Each site's content.config.ts re-exports this,
// so content is read from that site's own content/ folder.
// Every field below becomes a form field in Nuxt Studio.
// `label` / `description` are what comms staff see; `input: 'media'` gives a photo picker.

const image = (label: string) => property(z.string()).editor({ input: 'media', label })
const longText = (label: string, description?: string) =>
  property(z.string()).editor({ input: 'textarea', label, description })

const stat = z.object({
  value: z.string(),
  label: z.string(),
})

export default defineContentConfig({
  collections: {
    // ── Site-wide settings: one file per site, used everywhere (header, footer, homepage)
    settings: defineCollection({
      type: 'data',
      source: 'settings.yml',
      schema: z.object({
        description: longText('Site description', 'Shown on Google and when the homepage is shared'),
        footerAbout: longText('Footer: about the organisation'),
        stats: z.array(stat).default([]), // headline numbers shown on the homepage and footer
        phone: property(z.string()).editor({ label: 'Main phone number' }),
        email: z.string(),
        address: z.string(),
        postalAddress: z.string().default(''),
        officeHours: z.string().default(''),
        mapQuery: property(z.string()).editor({ label: 'Map search (address for Google Maps)' }).default(''),
        menu: z.array(z.object({
          label: property(z.string()).editor({ label: 'Link text' }),
          to: property(z.string()).editor({ label: 'Goes to', description: 'A page address like /about or /projects, or a full https:// link' }),
        })).default([]), // header menu; empty = the site's default menu
        social: z.object({
          youtube: z.string().optional(),
          facebook: z.string().optional(),
          x: z.string().optional(),
          instagram: z.string().optional(),
          linkedin: z.string().optional(),
        }).default({}),
        homepage: z.object({
          heroLabel: z.string(),
          heroHeading: z.string(),
          heroText: longText('Hero paragraph'),
          heroImage: image('Hero photo'),
          heroButtonText: property(z.string()).editor({ label: 'Hero button text (optional)', description: 'Default: the site\'s main button, e.g. Join JoyWo' }).optional(),
          heroPoints: property(z.array(z.string())).editor({ label: 'Hero highlights', description: 'Short facts under the hero buttons, e.g. Founded by H.E. Mama Rachel Ruto' }).default([]),
          explainerVideo: property(z.string()).editor({ label: 'Hero video (YouTube ID, optional)', description: 'The 11 characters after v= in the YouTube link' }).optional(),
          explainerLabel: z.string().optional(),
          programmesLabel: z.string().optional(),
          programmesHeading: z.string().default('Our programmes'),
          programmesText: z.string().default(''),
          impactHeading: z.string().optional(),
          impact: z.array(z.object({ value: z.string(), label: z.string(), link: z.string() })).default([]),
          storiesLabel: z.string().optional(),
          storiesHeading: z.string().default('Stories'),
          storiesText: z.string().optional(),
          featuredStories: z.array(z.string()).default([]),
          ctaHeading: z.string().optional(),
          ctaText: z.string().optional(),
          findUsHeading: property(z.string()).editor({ label: 'Find us: heading (optional)', description: 'Shows address, phone, email and map at the bottom of the homepage' }).optional(),
          findUsText: z.string().optional(),
        }),
      }),
    }),

    // ── Programme pages: content/programmes/<name>.yml → /projects/<name>
    programmes: defineCollection({
      type: 'data',
      source: 'programmes/*.yml',
      schema: z.object({
        slug: property(z.string()).editor({ hidden: true }).default(''), // old field; the web address is now the file name
        aliases: property(z.array(z.string())).editor({ hidden: true }).default([]), // old web addresses that redirect here
        order: property(z.number()).editor({ label: 'Order on Programmes page' }).default(99),
        published: property(z.boolean()).editor({ label: 'Show on website', description: 'Leave off while drafting' }).default(false),
        title: z.string().default(''),
        shortTitle: z.string().default(''),
        category: z.string().default(''),
        image: image('Cover photo').default(''),
        date: property(z.string()).editor({ label: 'Period', description: 'e.g. July 2025 – June 2026' }).default(''),
        summary: longText('Summary', 'One or two sentences, shown on cards and Google').default(''),
        stats: z.array(stat).default([]),
        sdgs: z.array(z.object({ code: z.string(), name: z.string() })).default([]),
        overview: longText('Overview').default(''),
        objectives: z.array(z.string()).default([]),
        methodology: longText('How it works').default(''),
        impact: longText('Results').default(''),
        story: z.object({
          title: z.string().default(''),
          location: z.string(),
          image: image('Story photo'),
          text: longText('Story text'),
        }).optional(),
        video: property(z.string()).editor({ label: 'YouTube ID (optional)' }).optional(),
        eligibility: z.string().default(''),
        howToApply: z.string().default(''),
        partners: z.array(z.string()).default([]),
        gallery: z.array(image('Gallery photo')).default([]),
      }),
    }),

    // ── News & events: content/news/YYYY-MM-DD-title.md
    news: defineCollection({
      type: 'page',
      source: 'news/*.md',
      schema: z.object({
        date: property(z.string()).editor({ label: 'Date (YYYY-MM-DD)' }).default(''),
        place: z.string().default(''),
        image: image('Photo').default(''),
        programme: property(z.string()).editor({ label: 'Related programme slug (optional)' }).optional(),
      }),
    }),

    // ── Member video stories: content/stories/<name>.yml
    stories: defineCollection({
      type: 'data',
      source: 'stories/*.yml',
      schema: z.object({
        order: z.number().default(99),
        published: property(z.boolean()).editor({ label: 'Show on website', description: 'Leave off while drafting' }).default(false),
        youtubeId: property(z.string()).editor({ label: 'YouTube ID', description: 'The 11 characters after v= in the YouTube link' }).default(''),
        title: z.string().default(''),
        narrator: property(z.string()).editor({ label: 'Member name' }).default(''),
        location: property(z.string()).editor({ label: 'County' }).default(''),
        summary: longText('Summary', 'Must describe what is actually in the video').default(''),
        tags: z.array(z.string()).default([]),
      }),
    }),

    // ── Any page: content/pages/about.md → /about, content/pages/partners/kenya.md → /partners/kenya
    // Staff add a page with "New file" in the editor and build it from blocks (hero, cards, gallery…).
    pages: defineCollection({
      type: 'page',
      source: { include: 'pages/**/*.md', prefix: '/' },
      schema: z.object({
        image: image('Header photo').optional(),
        eyebrow: property(z.string()).editor({ label: 'Small label above the title (optional)' }).optional(),
        banner: property(z.boolean()).editor({ label: 'Show title banner', description: 'Turn off if the page starts with a Hero block' }).default(true),
        published: property(z.boolean()).editor({ label: 'Show on website', description: 'Leave off while drafting' }).default(true),
      }),
    }),
  },
})
