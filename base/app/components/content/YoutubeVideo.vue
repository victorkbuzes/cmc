<script setup lang="ts">
// Page block: a YouTube video. Loads YouTube only when the visitor presses play.
const props = defineProps<{
  video: string
  label?: string
  title?: string
  text?: string
  caption?: string
}>()
defineStudioMeta<typeof props>({
  props: {
    video: { label: 'YouTube link or ID', description: 'Paste the YouTube link or the 11 characters after v=' },
    label: { label: 'Small green label (optional)' },
    title: { label: 'Title' },
    text: { label: 'Intro text (optional)' },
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
  <section v-if="vid" class="block section">
    <div class="container" style="max-width: 900px">
      <div v-if="label || title || text" class="section-header">
        <span v-if="label" class="eyebrow">{{ label }}</span>
        <h2 v-if="title">{{ title }}</h2>
        <p v-if="text" class="lead">{{ text }}</p>
      </div>
      <div class="ratio ratio-16x9 rounded-brand overflow-hidden bg-black">
        <iframe
          v-if="playing" :src="`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`" :title="title || 'Video'"
          allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen
        />
        <button v-else type="button" class="btn p-0 border-0 rounded-0" :aria-label="`Play ${title || 'video'}`" @click="playing = true">
          <img v-if="vid" :src="youtubeThumb(vid)" :alt="title || ''" class="w-100 h-100 object-fit-cover" loading="lazy" width="960" height="540">
          <span class="play position-absolute top-50 start-50 translate-middle rounded-circle bg-primary text-white d-grid" aria-hidden="true">▶</span>
        </button>
      </div>
      <p v-if="caption" class="small text-secondary mt-2 mb-0">{{ caption }}</p>
    </div>
  </section>
  <BlockEmpty v-else name="Youtube Video" />
</template>

<style scoped>
.play { width: 72px; height: 72px; place-items: center; font-size: 1.6rem; padding-left: 4px; }
</style>
