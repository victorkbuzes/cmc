export default defineAppConfig({
  site: {
    name: 'Joyful Women Organization',
    logo: '/joywo/logo.png',
    favicon: '/joywo/favicon.png',
    colors: { brand: '#e2622d', brandDark: '#b8461a', brandSoft: '#fdf0ea', accent: '#2f7d32', accentSoft: '#eaf4ea' },
    cta: { label: 'Join JoyWo', to: '/how-to-join' },
    labels: { programmes: 'Programmes', stories: 'Member stories', news: 'News and events' },
    nav: [
      { to: '/', label: 'Home' },
      { to: '/about', label: 'About us' },
      { to: '/projects', label: 'Programmes' },
      { to: '/news', label: 'News' },
      { to: '/stories', label: 'Stories' },
      { to: '/contact', label: 'Contact' },
    ],
    contactTopics: ['Table banking', 'Clean cooking / LPG', 'Kitchen garden / agroforestry', 'Poultry, BSF and agribusiness', 'Partnership', 'Media', 'Other'],
  },
})
