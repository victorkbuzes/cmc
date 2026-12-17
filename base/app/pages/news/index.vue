<script setup lang="ts">
const absoluteUrl = useAbsoluteUrl()
const { site } = useAppConfig()
const { data: news } = await useAsyncData('news', () => queryCollection('news').order('date', 'DESC').all())
useSeoMeta({
  title: site.labels.news,
  description: `Latest news and events from ${site.name}.`,
  ogImage: () => absoluteUrl(news.value?.[0]?.image),
})
</script>

<template>
  <div>
    <section class="page-hero"><div class="container">
      <span class="eyebrow">{{ site.labels.news }}</span>
      <h1>Latest news</h1>
    </div></section>
    <section class="section"><div class="container">
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        <div v-for="n in news" :key="n.path" class="col"><NewsCard :n="n" summary /></div>
      </div>
    </div></section>
  </div>
</template>

