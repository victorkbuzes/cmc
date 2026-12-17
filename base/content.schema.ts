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
    // ── Site-wide settings: one file per site, used everywhere (menu, header, footer, contact details).
    // The homepage itself is the page content/pages/index.md, built from blocks.
    settings: defineCollection({
      type: 'data',
      source: 'settings.yml',
      schema: z.object({
        description: longText('Site description', 'Shown on Google and when the homepage is shared'),
        footerAbout: longText('Footer: about the organisation'),
        stats: z.array(stat).default([]), // headline numbers shown in the footer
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
      }),
    }),

    // ── Programme pages: content/programmes/<name>.yml → /projects/<name>
    programmes: defineCollection({
      type: 'data',
      source: 'programmes/*.yml',
      schema: z.object({
        // Fields in the same order as the programme page, top to bottom
        published: property(z.boolean()).editor({ label: 'Show on website', description: 'Leave off while drafting' }).default(false),
        order: property(z.number()).editor({ label: 'Order on Programmes page' }).default(99),
        category: property(z.string()).editor({ label: 'Category (green label)', description: 'e.g. Environment & health' }).default(''),
        title: property(z.string()).editor({ label: 'Title' }).default(''),
        shortTitle: property(z.string()).editor({ label: 'Short title', description: 'Used on cards, the menu and the footer' }).default(''),
        summary: longText('Summary', 'One or two sentences, shown on cards and Google').default(''),
        date: property(z.string()).editor({ label: 'Period', description: 'e.g. July 2025 – June 2026' }).default(''),
        image: image('Cover photo').default(''),
        stats: property(z.array(stat)).editor({ label: 'Numbers (under the banner)' }).default([]),
        overview: longText('Overview').default(''),
        objectives: property(z.array(z.string())).editor({ label: 'What the programme does (list)' }).default([]),
        methodology: longText('How it works').default(''),
        impact: longText('Results').default(''),
        story: z.object({
          title: z.string().default(''),
          location: z.string(),
          image: image('Story photo'),
          text: longText('Story text'),
        }).optional(),
        video: property(z.string()).editor({ label: 'YouTube ID (optional)' }).optional(),
        gallery: z.array(image('Gallery photo')).default([]),
        eligibility: property(z.string()).editor({ label: 'Who can join' }).default(''),
        howToApply: property(z.string()).editor({ label: 'How to apply' }).default(''),
        partners: property(z.array(z.string())).editor({ label: 'Partners' }).default([]),
        sdgs: property(z.array(z.object({ code: z.string(), name: z.string() }))).editor({ label: 'Sustainable Development Goals' }).default([]),
        slug: property(z.string()).editor({ hidden: true }).default(''), // old field; the web address is now the file name
        aliases: property(z.array(z.string())).editor({ hidden: true }).default([]), // old web addresses that redirect here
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
        inMenu: property(z.boolean()).editor({ label: 'Show in menu', description: 'Adds this page to the top menu automatically' }).default(false),
        menuLabel: property(z.string()).editor({ label: 'Menu text (optional)', description: 'Default: the page title' }).optional(),
        menuPosition: property(z.number()).editor({ label: 'Position in menu (optional)', description: '1 = first. Default: just before the last link (usually Contact)' }).optional(),
      }),
    }),
  },
})
