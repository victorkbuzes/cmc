<script setup lang="ts">
const absoluteUrl = useAbsoluteUrl()
const route = useRoute()
const { data: n } = await useAsyncData(`news-${route.params.slug}`, () => queryCollection('news').path(route.path).first())
if (!n.value) throw createError({ statusCode: 404, statusMessage: 'News item not found', fatal: true })
useSeoMeta({
  title: () => n.value?.title,
  description: () => n.value?.description,
  ogTitle: () => n.value?.title,
  ogDescription: () => n.value?.description,
  ogImage: () => absoluteUrl(n.value?.image),
  ogType: 'article',
})
const fmt = (d: string) => new Date(d).toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })
</script>

<template>
  <article v-if="n" class="section">
    <div class="container prose">
      <nav class="crumbs" aria-label="Breadcrumb"><NuxtLink to="/news">← All news</NuxtLink></nav>
      <p class="date">{{ fmt(n.date) }} · {{ n.place }}</p>
      <h1>{{ n.title }}</h1>
      <img :src="n.image" :alt="n.title" width="960" height="600">
      <ContentRenderer :value="n" />
      <p v-if="n.programme"><NuxtLink :to="`/projects/${n.programme}`">About this programme →</NuxtLink></p>
    </div>
  </article>
</template>

<style scoped>
.date { color: var(--muted); font-size: .9rem; margin-bottom: .4rem; }
.crumbs { margin-bottom: 20px; }
</style>
