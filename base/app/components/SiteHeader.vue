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
  <header class="sticky-top bg-white border-bottom">
    <div v-if="s" class="bg-primary small">
      <div class="container d-flex gap-4 justify-content-center justify-content-lg-end py-1">
        <a :href="`tel:${s.phone.replace(/\s/g, '')}`" class="link-light text-decoration-none">{{ s.phone }}</a>
        <a :href="`mailto:${s.email}`" class="link-light text-decoration-none">{{ s.email }}</a>
      </div>
    </div>
    <nav class="navbar navbar-expand-lg py-2" aria-label="Main">
      <div class="container">
        <NuxtLink to="/" class="navbar-brand py-0" :aria-label="`${site.name} home`">
          <img :src="site.logo" :alt="site.name" width="140" height="56" class="brand-logo">
        </NuxtLink>
        <button class="navbar-toggler" type="button" :aria-expanded="open" aria-controls="main-nav" aria-label="Menu" @click="open = !open">
          <span class="navbar-toggler-icon" />
        </button>
        <div id="main-nav" class="collapse navbar-collapse" :class="{ show: open }">
          <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <li v-for="l in links" :key="l.to + l.label" class="nav-item">
              <BlockLink :to="l.to" class="nav-link">{{ l.label }}</BlockLink>
            </li>
            <li class="nav-item ms-lg-2 mt-2 mt-lg-0">
              <NuxtLink :to="site.cta.to" class="btn btn-primary btn-sm px-3 py-2">{{ site.cta.label }}</NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.brand-logo { height: 52px; width: auto; }
.nav-link { font-weight: 500; font-size: .95rem; color: var(--ink); }
.nav-link.router-link-exact-active { color: var(--brand-dark); }
</style>
