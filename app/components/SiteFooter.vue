<script setup lang="ts">
const { data: s } = await useSettings()
const { data: programmes } = await useAsyncData('footer-programmes', () =>
  queryCollection('programmes').where('published', '=', true).order('order', 'ASC').select('slug', 'shortTitle').all())
const socials = computed(() => Object.entries(s.value?.social || {}).filter(([, url]) => url) as [string, string][])
const names: Record<string, string> = { youtube: 'YouTube', facebook: 'Facebook', x: 'X (Twitter)', instagram: 'Instagram' }
</script>

<template>
  <footer class="ftr">
    <div class="container cols">
      <div>
        <img src="/joywo/logo.png" alt="Joyful Women Organization" width="140" height="56" class="logo">
        <p>A national movement founded in {{ s?.foundedYear }} by H.E. Mama Rachel Ruto, empowering grassroots women through Table Banking.</p>
        <p class="nums" v-if="s">{{ s.members }} members · {{ s.counties }} counties · {{ s.revolvingFund }} revolving fund</p>
      </div>
      <div>
        <h3>Programmes</h3>
        <ul><li v-for="p in programmes" :key="p.slug"><NuxtLink :to="`/projects/${p.slug}`">{{ p.shortTitle }}</NuxtLink></li></ul>
      </div>
      <div>
        <h3>Organisation</h3>
        <ul>
          <li><NuxtLink to="/about">About us</NuxtLink></li>
          <li><NuxtLink to="/news">News and events</NuxtLink></li>
          <li><NuxtLink to="/stories">Member stories</NuxtLink></li>
          <li><NuxtLink to="/how-to-join">How to join</NuxtLink></li>
          <li><NuxtLink to="/privacy">Privacy policy</NuxtLink></li>
        </ul>
      </div>
      <div v-if="s">
        <h3>Contact</h3>
        <p>{{ s.address }}<br>{{ s.postalAddress }}</p>
        <p><a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a><br><a :href="`mailto:${s.email}`">{{ s.email }}</a></p>
        <p class="social"><a v-for="[k, url] in socials" :key="k" :href="url" target="_blank" rel="noopener">{{ names[k] || k }}</a></p>
      </div>
    </div>
    <div class="container copy">© {{ new Date().getFullYear() }} Joyful Women Organization. Spreading the joy across Kenya.</div>
  </footer>
</template>

<style scoped>
.ftr { background: #23201d; color: #d9d3cc; padding: 56px 0 24px; margin-top: 0; font-size: .93rem; }
.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 32px; }
.logo { height: 48px; width: auto; background: #fff; border-radius: 8px; padding: 4px 8px; margin-bottom: 14px; }
h3 { color: #fff; font-size: 1rem; }
ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
a { color: #d9d3cc; text-decoration: none; }
a:hover { color: #fff; }
.nums { color: #f3b496; }
.social { display: flex; flex-wrap: wrap; gap: 12px; }
.copy { border-top: 1px solid #3a3531; margin-top: 36px; padding-top: 18px; font-size: .85rem; }
</style>
