<script setup lang="ts">
const absoluteUrl = useAbsoluteUrl()
const { data: page } = await useAsyncData('page-about', () => queryCollection('pages').path('/about').first())
if (!page.value) throw createError({ statusCode: 404, fatal: true })
useSeoMeta({
  title: () => page.value?.title,
  description: () => page.value?.description,
  ogImage: () => absoluteUrl(page.value?.image),
})
</script>

<template>
  <div v-if="page">
    <section class="page-hero"><div class="container">
      <span class="eyebrow">About {{ useAppConfig().site.name }}</span>
      <h1>{{ page.title }}</h1>
      <p class="lead">{{ page.description }}</p>
    </div></section>
    <section class="section"><div class="container prose">
      <ContentRenderer :value="page" />
    </div></section>
  </div>
</template>
