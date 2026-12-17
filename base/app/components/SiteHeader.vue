<script setup lang="ts">
const { data: s } = await useSettings()
const { site } = useAppConfig()
const open = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => (open.value = false))
// Menu comes from Settings → Menu in the editor; falls back to the site's built-in menu.
const fallback = site.nav || [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About us' },
  { to: '/projects', label: site.labels.programmes },
  { to: '/news', label: 'News' },
  { to: '/contact', label: 'Contact' },
]
const base = computed(() => (s.value?.menu?.length ? s.value.menu.filter(l => l.label && l.to) : fallback))
// Pages with "Show in menu" turned on (Page Settings) are added automatically
const { data: menuPages } = await useAsyncData('menu-pages', () =>
  queryCollection('pages').where('inMenu', '=', true).select('path', 'title', 'body', 'menuLabel', 'menuPosition', 'published').all())
const links = computed(() => {
  const list = [...base.value]
  const extra = (menuPages.value || [])
    .filter(p => p.published !== false && !list.some(l => l.to === p.path))
    .sort((a, b) => (a.menuPosition ?? 999) - (b.menuPosition ?? 999) || (a.title || '').localeCompare(b.title || ''))
  for (const p of extra) {
    const item = { to: p.path, label: p.menuLabel || pageHeading(p) || p.path }
    const at = p.menuPosition ? Math.min(Math.max(p.menuPosition - 1, 0), list.length) : Math.max(list.length - 1, 0)
    list.splice(at, 0, item)
  }
  return list
})
</script>

<template>
  <header class="site-header sticky-top">
    <div v-if="s" class="top-bar">
      <div class="container d-flex gap-4 justify-content-center justify-content-lg-end">
        <a :href="`tel:${s.phone.replace(/\s/g, '')}`" class="top-link">{{ s.phone }}</a>
        <a :href="`mailto:${s.email}`" class="top-link">{{ s.email }}</a>
      </div>
    </div>
    <nav class="navbar navbar-expand-lg py-0" aria-label="Main">
      <div class="container nav-inner">
        <NuxtLink to="/" class="navbar-brand py-0" :aria-label="`${site.name} home`">
          <img :src="site.logo" :alt="site.name" width="140" height="56" class="brand-logo">
        </NuxtLink>
        <button class="navbar-toggler" type="button" :aria-expanded="open" aria-controls="main-nav" aria-label="Menu" @click="open = !open">
          <span class="navbar-toggler-icon" />
        </button>
        <div id="main-nav" class="collapse navbar-collapse" :class="{ show: open }">
          <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-4 py-3 py-lg-0">
            <li v-for="l in links" :key="l.to + l.label" class="nav-item">
              <BlockLink :to="l.to" class="nav-link">{{ l.label }}</BlockLink>
            </li>
            <li class="nav-item ms-lg-2 mt-2 mt-lg-0">
              <NuxtLink :to="site.cta.to" class="btn btn-primary btn-sm nav-cta">{{ site.cta.label }} →</NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
/* joywo.org header: gradient top bar, white bar with uppercase bold links and an orange underline */
.top-bar { color: #fff; background: linear-gradient(90deg, var(--brand) 0%, var(--brand-mid) 50%, var(--brand-deep) 100%); padding: .35rem 0; font-size: .8rem; box-shadow: 0 1px 4px rgba(var(--bs-primary-rgb), 0.18); }
.top-link { color: #fff; font-weight: 600; text-decoration: none; }
.top-link:hover { opacity: .85; text-decoration: underline; }
.navbar { background: #fffffff5; -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); border-bottom: 2px solid rgba(var(--bs-primary-rgb), 0.12); }
.nav-inner { min-height: 66px; }
.brand-logo { height: 44px; width: auto; }
.nav-link {
  position: relative; padding: .4rem .2rem !important; font-size: .88rem; font-weight: 700;
  letter-spacing: .06em; text-transform: uppercase; color: var(--ink);
}
.nav-link::after { content: ''; position: absolute; left: 0; bottom: -4px; width: 0; height: 3px; border-radius: 999px; background: var(--brand); transition: width .25s; }
.nav-link:hover, .nav-link.router-link-exact-active { color: var(--brand); }
.nav-link:hover::after, .nav-link.router-link-exact-active::after { width: 100%; }
.nav-cta { --bs-btn-padding-x: 1.05rem; --bs-btn-padding-y: .45rem; --bs-btn-font-size: .8rem; --bs-btn-border-radius: 9999px; text-transform: uppercase; letter-spacing: .05em; }
.navbar-toggler { border: 0; background: var(--brand-soft); border-radius: var(--radius-sm); padding: .5rem; }
.navbar-toggler:focus { box-shadow: 0 0 0 4px var(--glow); }
@media (max-width: 991.98px) { .nav-link::after { display: none; } }
</style>
