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
const links = computed(() => (s.value?.menu?.length ? s.value.menu.filter(l => l.label && l.to) : fallback))
</script>

<template>
  <header class="hdr">
    <div v-if="s" class="top">
      <div class="container top-in">
        <a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a>
        <a :href="`mailto:${s.email}`">{{ s.email }}</a>
      </div>
    </div>
    <div class="container bar">
      <NuxtLink to="/" class="brand" :aria-label="`${site.name} home`">
        <img :src="site.logo" :alt="site.name" width="140" height="56">
      </NuxtLink>
      <button class="menu-btn" :aria-expanded="open" aria-controls="main-nav" @click="open = !open">
        <span class="sr">Menu</span><span class="bars" />
      </button>
      <nav id="main-nav" :class="{ open }" aria-label="Main">
        <BlockLink v-for="l in links" :key="l.to + l.label" :to="l.to">{{ l.label }}</BlockLink>
        <NuxtLink :to="site.cta.to" class="btn btn-primary join">{{ site.cta.label }}</NuxtLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.top { background: var(--brand); color: #fff; font-size: .85rem; }
.top-in { display: flex; gap: 20px; justify-content: flex-end; padding: 6px 0; }
.top a { color: #fff; text-decoration: none; }
.hdr { position: sticky; top: 0; z-index: 20; background: #fff; border-bottom: 1px solid var(--line); }
.bar { display: flex; align-items: center; justify-content: space-between; padding: 10px 0; gap: 16px; }
.brand img { height: 52px; width: auto; }
nav { display: flex; align-items: center; gap: 22px; }
nav a { text-decoration: none; color: var(--ink); font-weight: 500; font-size: .95rem; }
nav a.router-link-exact-active:not(.join) { color: var(--brand-dark); }
nav .join { color: #fff; padding: .55rem 1.1rem; }
.menu-btn { display: none; background: none; border: 1px solid var(--line); border-radius: 10px; width: 44px; height: 44px; cursor: pointer; }
.bars, .bars::before, .bars::after { display: block; width: 20px; height: 2px; background: var(--ink); margin: auto; position: relative; content: ''; }
.bars::before { position: absolute; top: -6px; } .bars::after { position: absolute; top: 6px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
@media (max-width: 900px) {
  .menu-btn { display: block; }
  nav { display: none; position: absolute; left: 0; right: 0; top: 100%; background: #fff; flex-direction: column; align-items: stretch; padding: 12px 16px 20px; border-bottom: 1px solid var(--line); gap: 4px; }
  nav.open { display: flex; }
  nav a { padding: 10px 4px; }
  .top-in { justify-content: center; }
}
</style>
