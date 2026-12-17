<script setup lang="ts">
// Page block: a grid of photos. Click a photo to see it large.
const props = defineProps<{
  heading?: string
  images?: { src: string, caption?: string }[]
}>()
defineStudioMeta<typeof props>({
  props: {
    heading: { label: 'Heading (optional)' },
    images: { label: 'Photos', fields: { src: { label: 'Photo', input: 'media' }, caption: { label: 'Caption (optional)' } } },
  },
})
const open = ref<number | null>(null)
const list = computed(() => (props.images || []).filter(i => i?.src))
const current = computed(() => (open.value === null ? undefined : list.value[open.value]))
</script>

<template>
  <section class="block section">
    <div class="container">
      <h2 v-if="heading">{{ heading }}</h2>
      <div class="gal">
        <button v-for="(im, i) in list" :key="i" type="button" @click="open = i">
          <img :src="im.src" :alt="im.caption || heading || 'Photo'" loading="lazy" width="480" height="360">
        </button>
      </div>
    </div>
    <div v-if="current" class="lb" role="dialog" aria-modal="true" @click.self="open = null">
      <figure>
        <img :src="current.src" :alt="current.caption || 'Photo'">
        <figcaption v-if="current.caption">{{ current.caption }}</figcaption>
      </figure>
      <button type="button" class="x" aria-label="Close" @click="open = null">×</button>
    </div>
  </section>
</template>

<style scoped>
.gal { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 12px; margin-top: 16px; }
.gal button { padding: 0; border: 0; background: none; cursor: zoom-in; border-radius: 10px; overflow: hidden; }
.gal img { width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; transition: transform .2s; }
.gal button:hover img { transform: scale(1.03); }
.lb { position: fixed; inset: 0; z-index: 60; background: rgba(0, 0, 0, .86); display: grid; place-items: center; padding: 16px; }
.lb figure { margin: 0; max-width: min(1100px, 100%); }
.lb img { max-height: 82vh; width: auto; margin: auto; border-radius: 8px; }
.lb figcaption { color: #eee; text-align: center; margin-top: 8px; }
.x { position: absolute; top: 12px; right: 16px; background: none; border: 0; color: #fff; font-size: 2.2rem; cursor: pointer; }
</style>
