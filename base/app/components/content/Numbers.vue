<script setup lang="ts">
// Page block: a row of big numbers (e.g. 300,000+ members). Each number can link to a page.
const props = withDefaults(defineProps<{
  label?: string
  heading?: string
  items?: { value: string, label: string, link?: string }[]
  background?: 'white' | 'cream'
  overlap?: boolean
}>(), { background: 'white', overlap: false })
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading (optional)' },
    items: { label: 'Numbers', fields: { value: { label: 'Number, e.g. 3,000+' }, label: { label: 'What it counts' }, link: { label: 'Goes to (optional)', description: 'e.g. /projects/table-banking' } } },
    background: { label: 'Background: white or cream' },
    overlap: { label: 'Overlap the banner above', description: 'Turn on when this comes straight after a Hero' },
  },
})
</script>

<template>
  <section v-if="items?.length" class="block" :class="[overlap ? 'nums-overlap' : 'section', background === 'cream' ? 'bg-alt' : '']">
    <div class="container">
      <div v-if="label || heading" class="section-header"><span v-if="label" class="eyebrow">{{ label }}</span><h2 v-if="heading">{{ heading }}</h2></div>
      <div class="row row-cols-2 g-3" :class="items.length === 3 || items.length > 4 ? 'row-cols-lg-3' : 'row-cols-lg-4'">
        <div v-for="(it, i) in items" :key="i" class="col">
          <BlockLink v-if="it.link" :to="it.link" class="stat text-center d-block text-decoration-none num-link"><strong>{{ it.value }}</strong><span>{{ it.label }}</span></BlockLink>
          <div v-else class="stat text-center"><strong>{{ it.value }}</strong><span>{{ it.label }}</span></div>
        </div>
      </div>
    </div>
  </section>
  <BlockEmpty v-else name="Numbers" />
</template>

<style scoped>
.nums-overlap { margin-top: -28px; position: relative; padding-bottom: 1rem; }
.num-link { transition: transform .15s; }
.num-link:hover { transform: translateY(-2px); }
:global(html[data-room]) .nums-overlap { margin-top: 24px; }
@media (max-width: 991.98px) { .nums-overlap { margin-top: 24px; } }
</style>
