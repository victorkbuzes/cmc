<script setup lang="ts">
// Page block: a grid of cards, each with photo, title, text and link.
const props = defineProps<{
  label?: string
  anchor?: string
  heading?: string
  text?: string
  items?: { title: string, text?: string, image?: string, link?: string, linkText?: string }[]
}>()
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading' },
    text: { label: 'Intro text', input: 'textarea' },
    anchor: { label: 'Link name (optional)' },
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
  <section v-if="items?.length || heading" :id="anchor || undefined" class="block section">
    <div class="container">
      <div v-if="label || heading || text" class="section-header">
        <span v-if="label" class="eyebrow">{{ label }}</span>
        <h2 v-if="heading">{{ heading }}</h2>
        <p v-if="text" class="lead">{{ text }}</p>
      </div>
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1 justify-content-center">
        <div v-for="(c, i) in items || []" :key="i" class="col">
          <article class="card card-hover h-100">
            <img v-if="c.image" :src="c.image" :alt="c.title" class="card-img-top" loading="lazy" width="640" height="400">
            <div class="card-body d-flex flex-column gap-2">
              <h3 class="card-title mb-0">{{ c.title }}</h3>
              <p v-if="c.text" class="card-text mb-0">{{ c.text }}</p>
              <BlockLink v-if="c.link" :to="c.link" class="mt-auto pt-1 fw-semibold text-decoration-none">{{ c.linkText || 'Read more' }} →</BlockLink>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
  <BlockEmpty v-else name="Cards" />
</template>
