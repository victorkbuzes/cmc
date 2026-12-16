<script setup lang="ts">
defineProps<{ p: { slug: string, title: string, shortTitle: string, category: string, image: string, summary: string } }>()
</script>

<template>
  <article class="card">
    <NuxtLink :to="`/projects/${p.slug}`" class="stretch">
      <img :src="p.image" :alt="p.shortTitle" loading="lazy" width="640" height="400">
    </NuxtLink>
    <div class="card-body">
      <span class="tag">{{ p.category }}</span>
      <h3><NuxtLink :to="`/projects/${p.slug}`" class="stretch">{{ p.shortTitle }}</NuxtLink></h3>
      <p>{{ p.summary }}</p>
      <NuxtLink :to="`/projects/${p.slug}`" class="more">Read more →</NuxtLink>
    </div>
  </article>
</template>

<style scoped>
.more { margin-top: auto; padding-top: 8px; font-weight: 600; text-decoration: none; }
</style>
