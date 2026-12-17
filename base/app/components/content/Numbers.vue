<script setup lang="ts">
// Page block: a row of big numbers (e.g. 300,000+ members).
const props = defineProps<{
  heading?: string
  items?: { value: string, label: string }[]
}>()
defineStudioMeta<typeof props>({
  props: {
    heading: { label: 'Heading (optional)' },
    items: { label: 'Numbers', fields: { value: { label: 'Number, e.g. 3,000+' }, label: { label: 'What it counts' } } },
  },
})
</script>

<template>
  <section v-if="items?.length" class="block section">
    <div class="container">
      <div v-if="heading" class="section-header"><h2>{{ heading }}</h2></div>
      <div class="row row-cols-2 row-cols-lg-4 g-3">
        <div v-for="(it, i) in items || []" :key="i" class="col">
          <div class="stat"><strong>{{ it.value }}</strong><span>{{ it.label }}</span></div>
        </div>
      </div>
    </div>
  </section>
  <BlockEmpty v-else name="Numbers" />
</template>
