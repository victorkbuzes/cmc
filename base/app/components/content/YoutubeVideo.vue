<script setup lang="ts">
// Page block: a YouTube video. Loads YouTube only when the visitor presses play.
const props = defineProps<{
  video: string
  title?: string
  caption?: string
}>()
defineStudioMeta<typeof props>({
  props: {
    video: { label: 'YouTube link or ID', description: 'Paste the YouTube link or the 11 characters after v=' },
    title: { label: 'Title' },
    caption: { label: 'Caption (optional)' },
  },
})
const vid = computed(() => {
  const m = (props.video || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)
  return m ? m[1] : (props.video || '').trim()
})
const playing = ref(false)
</script>

<template>
  <section class="block section">
    <div class="container narrow">
      <h2 v-if="title">{{ title }}</h2>
      <div class="frame">
        <iframe
          v-if="playing" :src="`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`" :title="title || 'Video'"
          allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen
        />
        <button v-else type="button" class="poster" :aria-label="`Play ${title || 'video'}`" @click="playing = true">
          <img v-if="vid" :src="youtubeThumb(vid)" :alt="title || ''" loading="lazy" width="960" height="540">
          <span class="play" aria-hidden="true">▶</span>
        </button>
      </div>
      <p v-if="caption" class="cap">{{ caption }}</p>
    </div>
  </section>
</template>

<style scoped>
.narrow { max-width: 900px; }
.frame { position: relative; aspect-ratio: 16 / 9; border-radius: var(--radius); overflow: hidden; background: #111; }
.frame iframe, .poster { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.poster { padding: 0; cursor: pointer; background: none; }
.poster img { width: 100%; height: 100%; object-fit: cover; }
.play { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 72px; height: 72px; border-radius: 50%; background: var(--brand); color: #fff; display: grid; place-items: center; font-size: 1.6rem; padding-left: 4px; }
.cap { color: var(--muted); font-size: .92rem; margin-top: 10px; }
</style>
