<script setup lang="ts">
defineProps<{ s: { youtubeId: string, title: string, narrator: string, location?: string, summary: string, tags?: string[] } }>()
defineEmits<{ play: [id: string, title: string] }>()
</script>

<template>
  <article class="card h-100">
    <button type="button" class="thumb btn p-0 border-0 rounded-0 position-relative bg-black" :aria-label="`Play video: ${s.title}`" @click="$emit('play', s.youtubeId, s.title)">
      <img :src="youtubeThumb(s.youtubeId)" :alt="`${s.narrator}`" class="card-img-top rounded-0 opacity-75" loading="lazy" width="480" height="360">
      <span class="play position-absolute top-50 start-50 translate-middle rounded-circle bg-primary text-white d-grid" aria-hidden="true">▶</span>
    </button>
    <div class="card-body d-flex flex-column gap-2">
      <span v-if="s.tags?.length" class="tag">{{ s.tags[0] }}</span>
      <h3 class="card-title mb-0">{{ s.title }}</h3>
      <p class="fw-medium mb-0">{{ s.narrator }}<template v-if="s.location"> · {{ s.location }}</template></p>
      <p class="card-text mb-0">{{ s.summary }}</p>
    </div>
  </article>
</template>

<style scoped>
.play { width: 60px; height: 60px; place-items: center; font-size: 1.3rem; padding-left: 3px; }
.thumb:hover img { opacity: 1 !important; }
</style>
