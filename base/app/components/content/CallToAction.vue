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
  <section class="block cta" :class="props.tone">
    <div class="container in">
      <h2>{{ heading }}</h2>
      <p v-if="text">{{ text }}</p>
      <BlockLink v-if="buttonText" :to="buttonLink" class="btn" :class="props.tone === 'light' ? 'btn-primary' : 'btn-white'">{{ buttonText }}</BlockLink>
    </div>
  </section>
</template>

<style scoped>
.cta { padding: clamp(40px, 6vw, 72px) 0; text-align: center; }
.cta.colour { background: var(--brand); color: #fff; }
.cta.light { background: var(--brand-soft); }
.in { max-width: 760px; }
.in p { opacity: .95; }
</style>
