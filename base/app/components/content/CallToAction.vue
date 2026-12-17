<script setup lang="ts">
// Page block: coloured band with a heading and a button (e.g. "Join a table").
const props = withDefaults(defineProps<{
  heading: string
  text?: string
  buttonText?: string
  buttonLink?: string
  tone?: 'colour' | 'light'
}>(), { tone: 'colour' })
defineStudioMeta<typeof props>({
  props: {
    heading: { label: 'Heading' },
    text: { label: 'Text', input: 'textarea' },
    buttonText: { label: 'Button text' },
    buttonLink: { label: 'Button goes to' },
    tone: { label: 'Background: colour or light' },
  },
})
</script>

<template>
  <section v-if="heading || text || buttonText" class="block section text-center" :class="props.tone === 'light' ? 'bg-brand-soft' : 'bg-primary text-white'">
    <div class="container" style="max-width: 760px">
      <h2 :class="{ 'text-white': props.tone !== 'light' }">{{ heading }}</h2>
      <p v-if="text">{{ text }}</p>
      <BlockLink v-if="buttonText" :to="buttonLink" class="btn" :class="props.tone === 'light' ? 'btn-primary' : 'btn-light'">{{ buttonText }}</BlockLink>
    </div>
  </section>
  <BlockEmpty v-else name="Call to Action" />
</template>
