<script setup lang="ts">
defineProps<{ p: { stem: string, title: string, shortTitle: string, category: string, image: string, summary: string } }>()
</script>

<template>
  <article class="card h-100 position-relative">
    <img v-if="p.image" :src="p.image" :alt="p.shortTitle" class="card-img-top" loading="lazy" width="640" height="400">
    <div class="card-body d-flex flex-column gap-2">
      <span class="tag">{{ p.category }}</span>
      <h3 class="card-title mb-0">
        <NuxtLink :to="`/projects/${slugOf(p)}`" class="stretched-link">{{ p.shortTitle }}</NuxtLink>
      </h3>
      <p class="card-text mb-0">{{ p.summary }}</p>
      <span class="mt-auto pt-2 fw-semibold link-primary">Read more →</span>
    </div>
  </article>
</template>
