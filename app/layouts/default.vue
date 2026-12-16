<script setup lang="ts">
const { public: pub } = useRuntimeConfig()
const route = useRoute()
useHead({
  titleTemplate: t => (t && t !== 'Joyful Women Organization' ? `${t} | Joyful Women Organization` : 'Joyful Women Organization (JoyWo) | Spreading The Joy'),
  link: [{ rel: 'canonical', href: () => pub.siteUrl.replace(/\/$/, '') + route.path }],
  meta: pub.isStaging ? [{ name: 'robots', content: 'noindex, nofollow' }] : [],
})
useSeoMeta({ ogSiteName: 'Joyful Women Organization', twitterCard: 'summary_large_image' })
</script>

<template>
  <div>
    <div v-if="pub.isStaging" class="staging-bar">
      Staging site for review. Changes here are not live on joywo.org yet.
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
