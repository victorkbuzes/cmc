<script setup lang="ts">
const absoluteUrl = useAbsoluteUrl()
const { site } = useAppConfig()
const { data: programmes } = await useAsyncData('programmes', () =>
  queryCollection('programmes').where('published', '=', true).order('order', 'ASC').all())
useSeoMeta({
  title: site.labels.programmes,
  description: () => `${site.name}: ${programmes.value?.map(p => p.shortTitle).join(', ')}.`,
  ogImage: () => absoluteUrl(programmes.value?.[0]?.image),
})
</script>

<template>
  <div>
    <section class="page-hero">
      <div class="container">
        <span class="eyebrow">What we do</span>
        <h1>{{ site.labels.programmes }}</h1>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          <div v-for="p in programmes" :key="p.stem" class="col"><ProgrammeCard :p="p" /></div>
        </div>
      </div>
    </section>
  </div>
</template>
