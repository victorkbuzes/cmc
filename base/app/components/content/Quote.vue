<script setup lang="ts">
// Page block: a message or quote from a person (e.g. the Patron), with optional photo and buttons.
// Longer text goes inside the block.
const props = withDefaults(defineProps<{
  label?: string
  heading?: string
  quote?: string
  text?: string
  name?: string
  role?: string
  image?: string
  buttonText?: string
  buttonLink?: string
  button2Text?: string
  button2Link?: string
  tone?: 'colour' | 'light'
  anchor?: string
}>(), { tone: 'colour' })
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small label (optional)' },
    heading: { label: 'Heading' },
    quote: { label: 'Quote (shown large)', input: 'textarea' },
    text: { label: 'Paragraph under the quote (optional)', input: 'textarea', description: 'For a long message, type it inside the block instead' },
    name: { label: 'Name' },
    role: { label: 'Role / title' },
    image: { label: 'Photo (optional)', input: 'media' },
    buttonText: { label: 'Button text (optional)' },
    buttonLink: { label: 'Button goes to' },
    button2Text: { label: 'Second button text' },
    button2Link: { label: 'Second button goes to' },
    tone: { label: 'Background: colour or light' },
    anchor: { label: 'Link name (optional)', description: 'e.g. patron → /about#patron' },
  },
  slots: { default: { label: 'Long text (optional)' } },
})
const dark = computed(() => props.tone !== 'light')
</script>

<template>
  <section v-if="quote || heading || text || $slots.default" :id="anchor || undefined" class="block section" :class="dark ? 'hero-grad' : 'bg-brand-soft'">
    <div class="container">
      <div class="row g-4 g-lg-5 align-items-center">
        <div v-if="image || name" class="col-lg-4 text-center">
          <img v-if="image" :src="image" :alt="name || ''" class="person rounded-brand mb-3" loading="lazy" width="360" height="440">
          <p v-if="name" class="fw-bold fs-5 mb-0" :class="{ 'text-white': dark }">{{ name }}</p>
          <p v-if="role" class="small mb-0" :class="dark ? 'role-light' : 'text-secondary'">{{ role }}</p>
        </div>
        <div :class="image || name ? 'col-lg-8' : 'col-lg-10 mx-auto'">
          <span v-if="label" class="eyebrow">{{ label }}</span>
          <h2 v-if="heading">{{ heading }}</h2>
          <blockquote v-if="quote" class="quote">“{{ quote.replace(/^["“]|["”]$/g, '') }}”</blockquote>
          <div class="more"><p v-if="text">{{ text }}</p><slot /></div>
          <div v-if="buttonText || button2Text" class="d-flex flex-wrap gap-2 mt-4">
            <BlockLink v-if="buttonText" :to="buttonLink" class="btn btn-lg btn-block-mobile" :class="dark ? 'btn-light' : 'btn-primary'">{{ buttonText }}</BlockLink>
            <BlockLink v-if="button2Text" :to="button2Link" class="btn btn-lg btn-block-mobile" :class="dark ? 'btn-glass' : 'btn-outline-primary'">{{ button2Text }}</BlockLink>
          </div>
        </div>
      </div>
    </div>
  </section>
  <BlockEmpty v-else name="Quote" />
</template>

<style scoped>
.person { width: 100%; max-width: 320px; aspect-ratio: 4 / 5; object-fit: cover; box-shadow: var(--shadow-xl); }
.quote { font-size: clamp(1.1rem, 2vw, 1.35rem); font-weight: 600; font-style: italic; line-height: 1.6; margin: 1rem 0 1.25rem; padding-left: 1.25rem; border-left: 4px solid currentColor; }
.hero-grad .quote { color: #fff; border-color: #ffffff80; }
.bg-brand-soft .quote { color: var(--ink); border-color: var(--brand); }
.hero-grad .more :deep(p) { color: #fff1eb; }
.more :deep(p) { line-height: 1.75; }
.role-light { color: #fff1eb; }
</style>
