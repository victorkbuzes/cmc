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
      <div class="container grid grid-3">
        <ProgrammeCard v-for="p in programmes" :key="p.stem" :p="p" />
      </div>
    </section>
  </div>
</template>
