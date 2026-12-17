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
  <section class="block b-hero">
    <div class="container in" :class="{ solo: !image }">
      <div>
        <span v-if="label" class="eyebrow">{{ label }}</span>
        <h1>{{ heading }}</h1>
        <p v-if="text" class="lead">{{ text }}</p>
        <p v-if="buttonText || button2Text" class="btns">
          <BlockLink v-if="buttonText" :to="buttonLink" class="btn btn-primary">{{ buttonText }}</BlockLink>
          <BlockLink v-if="button2Text" :to="button2Link" class="btn btn-ghost">{{ button2Text }}</BlockLink>
        </p>
      </div>
      <img v-if="image" :src="image" :alt="heading" width="720" height="480">
    </div>
  </section>
</template>

<style scoped>
.b-hero { background: var(--brand-soft); padding: clamp(40px, 6vw, 80px) 0; }
.in { display: grid; grid-template-columns: 1.1fr 1fr; gap: clamp(24px, 4vw, 56px); align-items: center; }
.in.solo { grid-template-columns: 1fr; max-width: 820px; }
img { border-radius: var(--radius); width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: cover; }
.btns { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 20px; }
@media (max-width: 800px) { .in { grid-template-columns: 1fr; } }
</style>
