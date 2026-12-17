// Defaults for every site. Each site overrides these in its own app/app.config.ts
// (name, logo, colours, menu). Lists (nav, contactTopics) are set only by the site.
export default defineAppConfig({
  site: {
    name: 'Website',
    logo: '/logo.png',
    favicon: '/favicon.png',
    colors: {
      brand: '#e2622d',
      brandDark: '#b8461a',
      brandSoft: '#fdf0ea',
      accent: '#2f7d32',
      accentSoft: '#eaf4ea',
    },
    cta: { label: 'Contact us', to: '/contact' }, // main button in the header and on programme pages
    labels: { programmes: 'Programmes', stories: 'Stories', news: 'News and events' },
  },
})

declare module '@nuxt/schema' {
  interface AppConfigInput {
    site?: {
      name?: string
      logo?: string
      favicon?: string
      colors?: Partial<Record<'brand' | 'brandBright' | 'brandMid' | 'brandDeep' | 'brandDark' | 'brandSoft' | 'line' | 'accent' | 'accentSoft', string>>
      cta?: { label: string, to: string }
      labels?: Partial<Record<'programmes' | 'stories' | 'news', string>>
      nav?: { to: string, label: string }[]
      contactTopics?: string[]
    }
  }
}
