<script setup lang="ts">
// Page block: big orange banner with heading, text, photo, buttons and short highlights.
const props = defineProps<{
  label?: string
  heading: string
  text?: string
  image?: string
  buttonText?: string
  buttonLink?: string
  button2Text?: string
  button2Link?: string
  video?: string
  points?: string[]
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
    button2Link: { label: 'Second button goes to', description: 'Leave empty if the second button plays the video below' },
    video: { label: 'Video for the second button (optional)', description: 'YouTube link or ID; the button then plays it' },
    points: { label: 'Highlights under the buttons (optional)', description: 'Short facts, e.g. Founded by H.E. Mama Rachel Ruto' },
  },
})
const vid = computed(() => {
  const m = (props.video || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)
  return m ? m[1] : (props.video || '').trim()
})
const playing = ref<string | null>(null)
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
            <BlockLink v-if="buttonText" :to="buttonLink" class="btn btn-light btn-lg btn-block-mobile">{{ buttonText }} →</BlockLink>
            <button v-if="button2Text && vid && !button2Link" type="button" class="btn btn-glass btn-lg btn-block-mobile" @click="playing = vid">▶ {{ button2Text }}</button>
            <BlockLink v-else-if="button2Text" :to="button2Link" class="btn btn-glass btn-lg btn-block-mobile">{{ button2Text }}</BlockLink>
          </div>
          <ul v-if="points?.length" class="hero-points list-unstyled d-flex flex-wrap gap-2 gap-md-3 mt-4 mb-0">
            <li v-for="pt in points" :key="pt">✓ {{ pt }}</li>
          </ul>
        </div>
        <div v-if="image" class="col-lg-6">
          <img :src="image" :alt="heading" class="ratio-3x2 rounded-brand shadow-lg" width="720" height="480">
        </div>
      </div>
    </div>
    <VideoModal :id="playing" :title="button2Text" @close="playing = null" />
  </section>
  <BlockEmpty v-else name="Hero" />
</template>

<style scoped>
.hero-points li { font-size: .85rem; font-weight: 600; color: #fff; background: #ffffff26; border-radius: 9999px; padding: .35rem .85rem; }
</style>
