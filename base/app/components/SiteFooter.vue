<script setup lang="ts">
const { data: s } = await useSettings()
const { site } = useAppConfig()
const { data: programmes } = await useAsyncData('footer-programmes', () =>
  queryCollection('programmes').where('published', '=', true).order('order', 'ASC').select('stem', 'shortTitle').all())
const socials = computed(() => Object.entries(s.value?.social || {}).filter(([, url]) => url) as [string, string][])
const names: Record<string, string> = { youtube: 'YouTube', facebook: 'Facebook', x: 'X (Twitter)', instagram: 'Instagram', linkedin: 'LinkedIn' }
</script>

<template>
  <footer class="site-footer">
    <div class="container footer-main">
      <div class="row g-4 g-lg-5">
        <div class="col-md-6 col-lg-4">
          <img :src="site.logo" :alt="site.name" width="140" height="58" class="footer-logo">
          <p v-if="s" class="footer-bio">{{ s.footerAbout }}</p>
          <p v-if="s?.stats?.length" class="footer-stats">{{ s.stats.map(x => `${x.value} ${x.label.toLowerCase()}`).join(' · ') }}</p>
        </div>
        <div v-if="programmes?.length" class="col-md-6 col-lg-3">
          <h3 class="footer-title">{{ site.labels.programmes }}</h3>
          <ul class="footer-links"><li v-for="p in programmes" :key="p.stem"><NuxtLink :to="`/projects/${slugOf(p)}`">{{ p.shortTitle }}</NuxtLink></li></ul>
        </div>
        <div class="col-md-6 col-lg-2">
          <h3 class="footer-title">Organisation</h3>
          <ul class="footer-links">
            <li><NuxtLink to="/about">About us</NuxtLink></li>
            <li><NuxtLink to="/news">{{ site.labels.news }}</NuxtLink></li>
            <li><NuxtLink to="/stories">{{ site.labels.stories }}</NuxtLink></li>
            <li><NuxtLink :to="site.cta.to">{{ site.cta.label }}</NuxtLink></li>
            <li><NuxtLink to="/privacy">Privacy policy</NuxtLink></li>
          </ul>
        </div>
        <div v-if="s" class="col-md-6 col-lg-3">
          <h3 class="footer-title">Contact</h3>
          <p>{{ s.address }}<template v-if="s.postalAddress"><br>{{ s.postalAddress }}</template></p>
          <p><a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a><br><a :href="`mailto:${s.email}`">{{ s.email }}</a></p>
          <p class="d-flex flex-wrap gap-3 mb-0"><a v-for="[k, url] in socials" :key="k" :href="url" target="_blank" rel="noopener" class="fw-semibold">{{ names[k] || k }}</a></p>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container">© {{ new Date().getFullYear() }} {{ site.name }}. All rights reserved.</div>
    </div>
  </footer>
</template>

<style scoped>
/* joywo.org footer: light cream, orange-tinted top border, headings with a short orange bar */
.site-footer { background: #fffaf5; border-top: 2px solid var(--line); color: var(--footer-text); font-size: .94rem; }
.footer-main { padding-block: 3.5rem 4rem; }
.footer-logo { height: 58px; width: auto; margin-bottom: 1.25rem; }
.footer-bio, .site-footer p { color: var(--footer-text); line-height: 1.7; }
.footer-stats { border-top: 1.5px solid var(--line); padding-top: 1.1rem; font-weight: 600; color: var(--brand) !important; font-size: .88rem; }
.footer-title { position: relative; margin-bottom: 1.5rem; font-size: 1.15rem; font-weight: 800; color: var(--ink); }
.footer-title::after { content: ''; position: absolute; left: 0; bottom: -6px; width: 32px; height: 3px; border-radius: 999px; background: var(--brand); }
.footer-links { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .85rem; }
.site-footer a { color: var(--footer-text); font-weight: 500; text-decoration: none; transition: all .2s; display: inline-block; }
.site-footer a:hover { color: var(--brand); transform: translateX(4px); }
.footer-bottom { background: #fff; border-top: 1.5px solid var(--line); padding: 1.5rem 0; color: var(--muted); font-size: .9rem; text-align: center; }
</style>
