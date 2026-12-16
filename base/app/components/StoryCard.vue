<script setup lang="ts">
defineProps<{ s: { youtubeId: string, title: string, narrator: string, location?: string, summary: string, tags?: string[] } }>()
defineEmits<{ play: [id: string, title: string] }>()
</script>

<template>
  <article class="card">
    <button class="thumb" :aria-label="`Play video: ${s.title}`" @click="$emit('play', s.youtubeId, s.title)">
      <img :src="youtubeThumb(s.youtubeId)" :alt="`${s.narrator}`" loading="lazy" width="480" height="360">
      <span class="play" aria-hidden="true">▶</span>
    </button>
    <div class="card-body">
      <span v-if="s.tags?.length" class="tag">{{ s.tags[0] }}</span>
      <h3>{{ s.title }}</h3>
      <p class="who">{{ s.narrator }}<template v-if="s.location"> · {{ s.location }}</template></p>
      <p>{{ s.summary }}</p>
    </div>
  </article>
</template>

<style scoped>
.thumb { position: relative; padding: 0; border: 0; cursor: pointer; background: #000; }
.thumb img { opacity: .92; }
.play { position: absolute; inset: 0; margin: auto; width: 60px; height: 60px; border-radius: 50%; background: var(--brand); color: #fff; display: grid; place-items: center; font-size: 1.3rem; }
.who { font-weight: 500; color: var(--ink) !important; }
</style>
