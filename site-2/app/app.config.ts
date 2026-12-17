export default defineAppConfig({
  site: {
    name: 'Site 2',
    logo: '/site-2/logo.png',
    favicon: '/site-2/favicon.png',
    colors: { brand: '#0f766e', brandBright: '#1a9e92', brandDark: '#0b5751', brandSoft: '#e6f4f2', accent: '#b45309', accentSoft: '#fdf3e3' },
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
