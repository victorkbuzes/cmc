<script setup lang="ts">
// Page block: a grid of cards, each with photo, title, text and link.
const props = defineProps<{
  heading?: string
  text?: string
  items?: { title: string, text?: string, image?: string, link?: string, linkText?: string }[]
}>()
defineStudioMeta<typeof props>({
  props: {
    heading: { label: 'Heading' },
    text: { label: 'Intro text', input: 'textarea' },
    items: {
      label: 'Cards',
      fields: {
        title: { label: 'Title' },
        text: { label: 'Text', input: 'textarea' },
        image: { label: 'Photo', input: 'media' },
        link: { label: 'Goes to (optional)' },
        linkText: { label: 'Link text', description: 'Default: Read more' },
      },
    },
  },
})
</script>

<template>
  <section class="block section">
    <div class="container">
      <h2 v-if="heading">{{ heading }}</h2>
      <p v-if="text" class="lead">{{ text }}</p>
      <div class="grid grid-3 list">
        <article v-for="(c, i) in items || []" :key="i" class="card">
          <img v-if="c.image" :src="c.image" :alt="c.title" loading="lazy" width="640" height="400">
          <div class="card-body">
            <h3>{{ c.title }}</h3>
            <p v-if="c.text">{{ c.text }}</p>
            <BlockLink v-if="c.link" :to="c.link" class="more">{{ c.linkText || 'Read more' }} →</BlockLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.list { margin-top: 24px; }
.card img { aspect-ratio: 16 / 10; object-fit: cover; width: 100%; height: auto; }
.more { margin-top: auto; font-weight: 600; text-decoration: none; }
</style>
