<script setup lang="ts">
const { public: pub } = useRuntimeConfig()
const { site } = useAppConfig()
const route = useRoute()
const c = site.colors
useHead({
  titleTemplate: t => (t && t !== site.name ? `${t} | ${site.name}` : site.name),
  link: [
    { rel: 'canonical', href: () => pub.siteUrl.replace(/\/$/, '') + route.path },
    { rel: 'icon', href: site.favicon },
  ],
  meta: pub.isStaging ? [{ name: 'robots', content: 'noindex, nofollow' }] : [],
  style: [{ textContent: `html:root{--brand:${c.brand};--brand-dark:${c.brandDark};--brand-soft:${c.brandSoft};--green:${c.accent};--green-soft:${c.accentSoft}}` }],
})
useSeoMeta({ ogSiteName: site.name, twitterCard: 'summary_large_image' })
</script>

<template>
  <div>
    <div v-if="pub.isStaging" class="staging-bar">
      Staging site for review. Changes here are not live yet.
    </div>
    <SiteHeader />
    <main>
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.staging-bar { background: #fff4c2; color: #5c4400; text-align: center; padding: 8px 16px; font-size: .9rem; font-weight: 500; }
</style>
