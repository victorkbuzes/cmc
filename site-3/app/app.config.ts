export default defineAppConfig({
  site: {
    name: 'Site 3',
    logo: '/site-3/logo.png',
    favicon: '/site-3/favicon.png',
    colors: { brand: '#6d28d9', brandBright: '#8d57e1', brandDark: '#4c1d95', brandSoft: '#f1ebfd', accent: '#0f766e', accentSoft: '#e6f4f2' },
    cta: { label: 'Contact us', to: '/contact' },
    labels: { programmes: 'Programmes', stories: 'Stories', news: 'News and events' },
    nav: [
      { to: '/', label: 'Home' },
      { to: '/about', label: 'About us' },
      { to: '/projects', label: 'Programmes' },
      { to: '/news', label: 'News' },
      { to: '/contact', label: 'Contact' },
    ],
    contactTopics: ['General question', 'Partnership', 'Media', 'Other'],
  },
})
