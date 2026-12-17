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
    <p v-if="page.published === false" class="draft">Draft: this page is hidden on the live site until “Show on website” is turned on.</p>
    <section v-if="page.banner !== false" class="page-hero">
      <div class="container" :class="{ split: page.image }">
        <div>
          <span v-if="page.eyebrow" class="eyebrow">{{ page.eyebrow }}</span>
          <h1>{{ page.title }}</h1>
          <p v-if="page.description" class="lead">{{ page.description }}</p>
        </div>
        <img v-if="page.image" :src="page.image" :alt="page.title" width="640" height="420">
      </div>
    </section>
    <ContentRenderer :value="page" class="page-body" />
  </div>
</template>

<style scoped>
.draft { margin: 0; background: #fff4d6; color: #6b4e00; text-align: center; padding: 8px 16px; font-size: .9rem; }
.split { display: grid; grid-template-columns: 1.2fr 1fr; gap: clamp(24px, 4vw, 56px); align-items: center; }
.split img { border-radius: var(--radius); width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: cover; }
@media (max-width: 800px) { .split { grid-template-columns: 1fr; } }
</style>
