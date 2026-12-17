<script setup lang="ts">
const { public: pub } = useRuntimeConfig()
const { site } = useAppConfig()
const route = useRoute()
const c = site.colors
// '#e2622d' → '226,98,45' (Bootstrap needs colours as r,g,b too)
const rgb = (hex: string) => (hex.replace('#', '').match(/../g) || []).map(h => parseInt(h, 16)).join(',')
useHead({
  titleTemplate: t => (t && t !== site.name ? `${t} | ${site.name}` : site.name),
  link: [
    { rel: 'canonical', href: () => pub.siteUrl.replace(/\/$/, '') + route.path },
    { rel: 'icon', href: site.favicon },
  ],
  meta: pub.isStaging ? [{ name: 'robots', content: 'noindex, nofollow' }] : [],
  // Each site's colours, fed into Bootstrap's variables (bg-primary, links, buttons…)
  style: [{ textContent: `html:root{--brand:${c.brand};--brand-bright:${(c as { brandBright?: string }).brandBright || c.brand};--brand-dark:${c.brandDark};--brand-soft:${c.brandSoft};--green:${c.accent};--green-soft:${c.accentSoft};`
    + `--bs-primary:${c.brand};--bs-primary-rgb:${rgb(c.brand)};--bs-link-color:${c.brandDark};--bs-link-color-rgb:${rgb(c.brandDark)};`
    + `--bs-link-hover-color:${c.brand};--bs-link-hover-color-rgb:${rgb(c.brand)};--bs-primary-bg-subtle:${c.brandSoft};--bs-primary-text-emphasis:${c.brandDark};`
    + `--bs-success:${c.accent};--bs-success-rgb:${rgb(c.accent)};--bs-success-bg-subtle:${c.accentSoft}}` }],
})
useSeoMeta({ ogSiteName: site.name, twitterCard: 'summary_large_image' })
</script>

<template>
  <div>
    <div v-if="pub.isStaging" class="alert alert-warning rounded-0 border-0 text-center py-2 mb-0 small fw-semibold">
      Staging site for review. Changes here are not live yet.
    </div>
    <SiteHeader />
    <main>
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
