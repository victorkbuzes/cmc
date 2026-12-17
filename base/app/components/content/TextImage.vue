<script setup lang="ts">
// Page block: text beside a photo. The text is typed inside the block.
const props = withDefaults(defineProps<{
  heading?: string
  image?: string
  imageSide?: 'left' | 'right'
  buttonText?: string
  buttonLink?: string
}>(), { imageSide: 'right' })
defineStudioMeta<typeof props>({
  props: {
    heading: { label: 'Heading' },
    image: { label: 'Photo', input: 'media' },
    imageSide: { label: 'Photo on the left or right' },
    buttonText: { label: 'Button text (optional)' },
    buttonLink: { label: 'Button goes to' },
  },
  slots: { default: { label: 'Text' } },
})
</script>

<template>
  <section class="block section">
    <div class="container in" :class="{ flip: imageSide === 'left', solo: !image }">
      <div class="txt">
        <h2 v-if="heading">{{ heading }}</h2>
        <slot />
        <p v-if="buttonText"><BlockLink :to="buttonLink" class="btn btn-primary">{{ buttonText }}</BlockLink></p>
      </div>
      <img v-if="image" :src="image" :alt="heading || ''" loading="lazy" width="720" height="480">
    </div>
  </section>
</template>

<style scoped>
.in { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(24px, 4vw, 56px); align-items: center; }
.in.solo { grid-template-columns: 1fr; max-width: 72ch; }
.in.flip img { order: -1; }
img { border-radius: var(--radius); width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: cover; }
.txt :deep(p:last-child) { margin-bottom: 0; }
@media (max-width: 800px) { .in { grid-template-columns: 1fr; } .in.flip img { order: 0; } }
</style>
