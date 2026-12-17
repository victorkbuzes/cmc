<script setup lang="ts">
defineProps<{ n: { path: string, title: string, image?: string, date?: string, place?: string, description?: string }, summary?: boolean }>()
</script>

<template>
  <article class="card h-100 position-relative">
    <img v-if="n.image" :src="n.image" :alt="n.title" class="card-img-top" loading="lazy" width="640" height="400">
    <div class="card-body d-flex flex-column gap-2">
      <span class="date">{{ datePlace(n) }}</span>
      <h3 class="card-title mb-0"><NuxtLink :to="n.path" class="stretched-link">{{ n.title }}</NuxtLink></h3>
      <p v-if="summary && n.description" class="card-text mb-0">{{ n.description }}</p>
    </div>
  </article>
</template>
