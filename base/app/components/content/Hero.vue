<script setup lang="ts">
// Page block: big banner with heading, text, photo and up to two buttons.
const props = defineProps<{
  label?: string
  heading: string
  text?: string
  image?: string
  buttonText?: string
  buttonLink?: string
  button2Text?: string
  button2Link?: string
}>()
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small label above the heading' },
    heading: { label: 'Heading' },
    text: { label: 'Text', input: 'textarea' },
    image: { label: 'Photo', input: 'media' },
    buttonText: { label: 'Button text' },
    buttonLink: { label: 'Button goes to', description: 'e.g. /contact' },
    button2Text: { label: 'Second button text' },
    button2Link: { label: 'Second button goes to' },
  },
})
</script>

<template>
  <section v-if="heading" class="block b-hero hero-grad py-5">
    <div class="container py-lg-4">
      <div class="row g-4 g-lg-5 align-items-center">
        <div :class="image ? 'col-lg-6' : 'col-lg-9'">
          <span v-if="label" class="eyebrow">{{ label }}</span>
          <h1>{{ heading }}</h1>
          <p v-if="text" class="lead">{{ text }}</p>
          <div v-if="buttonText || button2Text" class="d-flex flex-wrap gap-2 mt-4">
            <BlockLink v-if="buttonText" :to="buttonLink" class="btn btn-light btn-lg btn-block-mobile">{{ buttonText }}</BlockLink>
            <BlockLink v-if="button2Text" :to="button2Link" class="btn btn-glass btn-lg btn-block-mobile">{{ button2Text }}</BlockLink>
          </div>
        </div>
        <div v-if="image" class="col-lg-6">
          <img :src="image" :alt="heading" class="ratio-3x2 rounded-brand shadow-lg" width="720" height="480">
        </div>
      </div>
    </div>
  </section>
  <BlockEmpty v-else name="Hero" />
</template>
