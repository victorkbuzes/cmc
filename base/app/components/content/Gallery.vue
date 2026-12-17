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
  <section v-if="list.length" class="block section">
    <div class="container">
      <div v-if="heading" class="section-header"><h2>{{ heading }}</h2></div>
      <div class="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-2 g-md-3">
        <div v-for="(im, i) in list" :key="i" class="col">
          <button type="button" class="btn p-0 border-0 w-100 overflow-hidden rounded-3 thumb" @click="open = i">
            <img :src="im.src" :alt="im.caption || heading || 'Photo'" class="w-100" loading="lazy" width="480" height="360">
          </button>
        </div>
      </div>
    </div>
    <Teleport to="body">
      <template v-if="current">
        <div class="modal d-block" tabindex="-1" role="dialog" aria-modal="true" aria-label="Photo" @click.self="open = null">
          <div class="modal-dialog modal-xl modal-dialog-centered">
            <div class="modal-content bg-transparent border-0">
              <div class="text-end"><button type="button" class="btn-close btn-close-white mb-2" aria-label="Close" @click="open = null" /></div>
              <img :src="current.src" :alt="current.caption || 'Photo'" class="img-fluid rounded-3 mx-auto d-block" style="max-height: 82vh">
              <p v-if="current.caption" class="text-white text-center mt-2 mb-0">{{ current.caption }}</p>
            </div>
          </div>
        </div>
        <div class="modal-backdrop show" />
      </template>
    </Teleport>
  </section>
  <BlockEmpty v-else name="Gallery" />
</template>

<style scoped>
.thumb img { aspect-ratio: 4 / 3; object-fit: cover; transition: transform .2s; }
.thumb:hover img { transform: scale(1.03); }
.thumb { cursor: zoom-in; }
</style>
