<script setup lang="ts">
// Every page made in the editor (content/pages/*.md) is shown here: /about, /privacy, /partners …
// Pages are built from text and blocks (Hero, Cards, Gallery, Video, FAQ …).
const route = useRoute()
const { public: pub } = useRuntimeConfig()
const absoluteUrl = useAbsoluteUrl()
const path = route.path.replace(/\/+$/, '') || '/'
// Pages → home holds extra homepage sections; its own address shows them on the homepage
if (path === '/home') await navigateTo('/#home-sections', { redirectCode: 301 })
const { data: page } = await useAsyncData(`page-${path}`, () => queryCollection('pages').path(path).first())
// Drafts show on staging (with a notice) but never on the live site
const previewDrafts = pub.isStaging || import.meta.dev
if (!page.value || (page.value.published === false && !previewDrafts))
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

// The page heading is the first "# Heading" written in the page (what staff see at the top of the
// editor); otherwise the title from Page Settings. The editor names new pages "<name> file", so
// that placeholder title gives way to the heading too.
const firstHeading = computed(() => {
  const n = (page.value?.body as { value?: unknown[] } | undefined)?.value?.[0]
  const text = (x: unknown): string => typeof x === 'string' ? x : Array.isArray(x) ? x.slice(2).map(text).join('') : ''
  return Array.isArray(n) && n[0] === 'h1' ? text(n).trim() : ''
})
const heading = computed(() => firstHeading.value || page.value?.title || '')
// The editor fills the short description from the first paragraph; don't show the same words twice.
const bannerText = computed(() => {
  const d = page.value?.description || ''
  const nodes = (page.value?.body as { value?: unknown[] } | undefined)?.value || []
  const text = (x: unknown): string => typeof x === 'string' ? x : Array.isArray(x) ? x.slice(2).map(text).join('') : ''
  const firstP = nodes.find(n => Array.isArray(n) && n[0] === 'p')
  return firstP && text(firstP).trim() === d.trim() ? '' : d
})
const seoTitle = computed(() => (!page.value?.title || / file$/.test(page.value.title) ? heading.value : page.value.title))

useSeoMeta({
  title: () => seoTitle.value,
  description: () => page.value?.description,
  ogTitle: () => seoTitle.value,
  ogDescription: () => page.value?.description,
  ogImage: () => absoluteUrl(page.value?.image),
})
</script>

<template>
  <div v-if="page">
    <p v-if="page.published === false" class="alert alert-warning rounded-0 border-0 text-center small py-2 mb-0">Draft: this page is hidden on the live site until “Show on website” is turned on.</p>
    <section v-if="page.banner !== false" class="page-hero" :class="{ 'text-start': page.image }">
      <div class="container">
        <div class="row g-4 g-lg-5 align-items-center">
          <div :class="page.image ? 'col-lg-7' : 'col-12'">
            <span v-if="page.eyebrow" class="eyebrow">{{ page.eyebrow }}</span>
            <h1>{{ heading }}</h1>
            <p v-if="bannerText" class="lead mb-0">{{ bannerText }}</p>
          </div>
          <div v-if="page.image" class="col-lg-5">
            <img :src="page.image" :alt="page.title" class="ratio-3x2 rounded-brand shadow-lg" width="640" height="420">
          </div>
        </div>
      </div>
    </section>
    <!-- With the banner on, the page's first heading is shown in the banner instead -->
    <ContentRenderer :value="page" class="page-body" :class="{ 'hide-first-h1': page.banner !== false && firstHeading }" />
  </div>
</template>
