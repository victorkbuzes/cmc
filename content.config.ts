import { defineCollection, defineContentConfig, property } from '@nuxt/content'
import { z } from 'zod'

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
    // ── Site-wide settings: one file, used everywhere (header, footer, homepage numbers)
    settings: defineCollection({
      type: 'data',
      source: 'settings.yml',
      schema: z.object({
        members: property(z.string()).editor({ label: 'Total members', description: 'Shown on every page, e.g. 300,000+' }),
        counties: property(z.string()).editor({ label: 'Counties reached' }),
        revolvingFund: property(z.string()).editor({ label: 'Revolving fund', description: 'e.g. KES 3.9B' }),
        membersPerTable: z.string(),
        foundedYear: z.number(),
        phone: property(z.string()).editor({ label: 'Main phone number' }),
        email: z.string(),
        address: z.string(),
        postalAddress: z.string(),
        officeHours: z.string(),
        social: z.object({
          youtube: z.string().optional(),
          facebook: z.string().optional(),
          x: z.string().optional(),
          instagram: z.string().optional(),
        }),
        homepage: z.object({
          heroLabel: z.string(),
          heroHeading: z.string(),
          heroText: longText('Hero paragraph'),
          heroImage: image('Hero photo'),
          explainerVideo: property(z.string()).editor({ label: 'Table banking explainer (YouTube ID)', description: 'The 11 characters after v= in the YouTube link' }),
          impactHeading: z.string(),
          impact: z.array(z.object({ value: z.string(), label: z.string(), link: z.string() })),
          featuredStories: z.array(z.string()),
        }),
      }),
    }),

    // ── Programme pages: content/programmes/<slug>.yml
    programmes: defineCollection({
      type: 'data',
      source: 'programmes/*.yml',
      schema: z.object({
        slug: property(z.string()).editor({ label: 'Web address', description: 'joywo.org/projects/<this>. Do not change after publishing.' }),
        aliases: z.array(z.string()).default([]),
        order: property(z.number()).editor({ label: 'Order on Programmes page' }),
        published: property(z.boolean()).editor({ label: 'Show on website' }),
        title: z.string(),
        shortTitle: z.string(),
        category: z.string(),
        image: image('Cover photo'),
        date: property(z.string()).editor({ label: 'Period', description: 'e.g. July 2025 – June 2026' }),
        summary: longText('Summary', 'One or two sentences, shown on cards and Google'),
        stats: z.array(stat),
        sdgs: z.array(z.object({ code: z.string(), name: z.string() })).default([]),
        overview: longText('Overview'),
        objectives: z.array(z.string()),
        methodology: longText('How it works'),
        impact: longText('Results'),
        story: z.object({
          title: z.string(),
          location: z.string(),
          image: image('Story photo'),
          text: longText('Story text'),
        }).optional(),
        video: property(z.string()).editor({ label: 'YouTube ID (optional)' }).optional(),
        eligibility: z.string(),
        howToApply: z.string(),
        partners: z.array(z.string()).default([]),
        gallery: z.array(image('Gallery photo')).default([]),
      }),
    }),

    // ── News & events: content/news/YYYY-MM-DD-title.md
    news: defineCollection({
      type: 'page',
      source: 'news/*.md',
      schema: z.object({
        date: property(z.string()).editor({ label: 'Date (YYYY-MM-DD)' }),
        place: z.string(),
        image: image('Photo'),
        programme: property(z.string()).editor({ label: 'Related programme slug (optional)' }).optional(),
      }),
    }),

    // ── Member video stories: content/stories/<name>.yml
    stories: defineCollection({
      type: 'data',
      source: 'stories/*.yml',
      schema: z.object({
        order: z.number(),
        published: z.boolean(),
        youtubeId: property(z.string()).editor({ label: 'YouTube ID', description: 'The 11 characters after v= in the YouTube link' }),
        title: z.string(),
        narrator: property(z.string()).editor({ label: 'Member name' }),
        location: property(z.string()).editor({ label: 'County' }),
        summary: longText('Summary', 'Must describe what is actually in the video'),
        tags: z.array(z.string()).default([]),
      }),
    }),

    // ── Simple text pages: content/pages/about.md → /about
    pages: defineCollection({
      type: 'page',
      source: { include: 'pages/*.md', prefix: '/' },
      schema: z.object({
        image: image('Header photo').optional(),
      }),
    }),
  },
})
