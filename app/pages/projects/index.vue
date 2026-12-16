<script setup lang="ts">
const absoluteUrl = useAbsoluteUrl()
const { data: programmes } = await useAsyncData('programmes', () =>
  queryCollection('programmes').where('published', '=', true).order('order', 'ASC').all())
useSeoMeta({
  title: 'Programmes',
  description: 'Joyful Women programmes in clean cooking, kitchen gardens, agroforestry, poultry, Black Soldier Fly farming, digital literacy, business training and mobility.',
  ogImage: () => absoluteUrl(programmes.value?.[0]?.image),
})
</script>

<template>
  <div>
    <section class="page-hero">
      <div class="container">
        <span class="eyebrow">What we do</span>
        <h1>Programmes and initiatives</h1>
        <p class="lead">Delivered through Joyful Women table banking groups, with partners across government, development and the private sector.</p>
      </div>
    </section>
    <section class="section">
      <div class="container grid grid-3">
        <ProgrammeCard v-for="p in programmes" :key="p.slug" :p="p" />
      </div>
    </section>
  </div>
</template>
