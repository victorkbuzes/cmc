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
  <section v-if="heading || image || $slots.default" class="block section">
    <div class="container">
      <div class="row g-4 g-lg-5 align-items-center">
        <div :class="image ? 'col-lg-6' : 'col-lg-8'">
          <h2 v-if="heading">{{ heading }}</h2>
          <slot />
          <p v-if="buttonText" class="mt-3 mb-0"><BlockLink :to="buttonLink" class="btn btn-primary btn-block-mobile">{{ buttonText }}</BlockLink></p>
        </div>
        <div v-if="image" class="col-lg-6" :class="{ 'order-lg-first': imageSide === 'left' }">
          <img :src="image" :alt="heading || ''" class="ratio-3x2 rounded-brand" loading="lazy" width="720" height="480">
        </div>
      </div>
    </div>
  </section>
  <BlockEmpty v-else name="Text Image" />
</template>
