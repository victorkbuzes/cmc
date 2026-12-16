<script setup lang="ts">
const { data: page } = await useAsyncData('page-privacy', () => queryCollection('pages').path('/privacy').first())
if (!page.value) throw createError({ statusCode: 404, fatal: true })
useSeoMeta({ title: () => page.value?.title, description: () => page.value?.description })
</script>

<template>
  <section v-if="page" class="section"><div class="container prose">
    <h1>{{ page.title }}</h1>
    <ContentRenderer :value="page" />
  </div></section>
</template>
