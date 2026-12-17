export default defineAppConfig({
  site: {
    name: 'Joyful Women Organization',
    logo: '/joywo/logo.png',
    favicon: '/joywo/favicon.png',
    // Same colours as joywo.org
    colors: { brand: '#f05c2a', brandBright: '#ff7847', brandMid: '#ff6e3d', brandDeep: '#ea580c', brandDark: '#bf3c12', brandSoft: '#fff4ee', line: '#fed7aa', accent: '#0f8746', accentSoft: '#eaf6ef' },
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
