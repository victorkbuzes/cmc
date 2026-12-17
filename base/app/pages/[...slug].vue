<script setup lang="ts">
// Every page made in the editor (content/pages/*.md) is shown here: /about, /privacy, /partners …
// Pages are built from text and blocks (Hero, Cards, Gallery, Video, FAQ …).
const route = useRoute()
const { public: pub } = useRuntimeConfig()
const absoluteUrl = useAbsoluteUrl()
const path = route.path.replace(/\/+$/, '') || '/'
const { data: page } = await useAsyncData(`page-${path}`, () => queryCollection('pages').path(path).first())
// Drafts show on staging (with a notice) but never on the live site
const previewDrafts = pub.isStaging || import.meta.dev
if (!page.value || (page.value.published === false && !previewDrafts))
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

useSeoMeta({
  title: () => page.value?.title,
  description: () => page.value?.description,
  ogTitle: () => page.value?.title,
  ogDescription: () => page.value?.description,
  ogImage: () => absoluteUrl(page.value?.image),
})
</script>

<template>
  <div v-if="page">
    <p v-if="page.published === false" class="alert alert-warning rounded-0 border-0 text-center small py-2 mb-0">Draft: this page is hidden on the live site until “Show on website” is turned on.</p>
    <section v-if="page.banner !== false" class="page-hero">
      <div class="container">
        <div class="row g-4 g-lg-5 align-items-center">
          <div :class="page.image ? 'col-lg-7' : 'col-12'">
            <span v-if="page.eyebrow" class="eyebrow">{{ page.eyebrow }}</span>
            <h1>{{ page.title }}</h1>
            <p v-if="page.description" class="lead mb-0">{{ page.description }}</p>
          </div>
          <div v-if="page.image" class="col-lg-5">
            <img :src="page.image" :alt="page.title" class="ratio-3x2 rounded-brand" width="640" height="420">
          </div>
        </div>
      </div>
    </section>
    <ContentRenderer :value="page" class="page-body" />
  </div>
</template>
