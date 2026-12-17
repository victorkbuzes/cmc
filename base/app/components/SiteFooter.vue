<script setup lang="ts">
const { data: s } = await useSettings()
const { site } = useAppConfig()
const { data: programmes } = await useAsyncData('footer-programmes', () =>
  queryCollection('programmes').where('published', '=', true).order('order', 'ASC').select('stem', 'shortTitle').all())
const socials = computed(() => Object.entries(s.value?.social || {}).filter(([, url]) => url) as [string, string][])
const names: Record<string, string> = { youtube: 'YouTube', facebook: 'Facebook', x: 'X (Twitter)', instagram: 'Instagram', linkedin: 'LinkedIn' }
</script>

<template>
  <footer class="ftr pt-5 pb-4">
    <div class="container">
      <div class="row g-4">
        <div class="col-md-6 col-lg-3">
          <img :src="site.logo" :alt="site.name" width="140" height="56" class="logo mb-3">
          <p v-if="s">{{ s.footerAbout }}</p>
          <p v-if="s?.stats?.length" class="nums">{{ s.stats.map(x => `${x.value} ${x.label.toLowerCase()}`).join(' · ') }}</p>
        </div>
        <div v-if="programmes?.length" class="col-md-6 col-lg-3">
          <h3>{{ site.labels.programmes }}</h3>
          <ul class="list-unstyled d-grid gap-1"><li v-for="p in programmes" :key="p.stem"><NuxtLink :to="`/projects/${slugOf(p)}`">{{ p.shortTitle }}</NuxtLink></li></ul>
        </div>
        <div class="col-md-6 col-lg-3">
          <h3>Organisation</h3>
          <ul class="list-unstyled d-grid gap-1">
            <li><NuxtLink to="/about">About us</NuxtLink></li>
            <li><NuxtLink to="/news">{{ site.labels.news }}</NuxtLink></li>
            <li><NuxtLink to="/stories">{{ site.labels.stories }}</NuxtLink></li>
            <li><NuxtLink :to="site.cta.to">{{ site.cta.label }}</NuxtLink></li>
            <li><NuxtLink to="/privacy">Privacy policy</NuxtLink></li>
          </ul>
        </div>
        <div v-if="s" class="col-md-6 col-lg-3">
          <h3>Contact</h3>
          <p>{{ s.address }}<template v-if="s.postalAddress"><br>{{ s.postalAddress }}</template></p>
          <p><a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a><br><a :href="`mailto:${s.email}`">{{ s.email }}</a></p>
          <p class="d-flex flex-wrap gap-3"><a v-for="[k, url] in socials" :key="k" :href="url" target="_blank" rel="noopener">{{ names[k] || k }}</a></p>
        </div>
      </div>
      <div class="border-top border-secondary-subtle border-opacity-25 mt-4 pt-3 small">© {{ new Date().getFullYear() }} {{ site.name }}.</div>
    </div>
  </footer>
</template>

<style scoped>
.ftr { background: #23201d; color: #d9d3cc; font-size: .93rem; }
.logo { height: 48px; width: auto; background: #fff; border-radius: 8px; padding: 4px 8px; }
h3 { color: #fff; font-size: 1rem; }
a { color: #d9d3cc; text-decoration: none; }
a:hover { color: #fff; }
.nums { color: #f3b496; }
</style>
