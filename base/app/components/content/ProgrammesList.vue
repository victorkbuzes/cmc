<script setup lang="ts">
// Page block: programme cards (fills itself in from the Programmes section).
const props = withDefaults(defineProps<{ label?: string, heading?: string, text?: string, count?: number | string, category?: string, buttonText?: string, buttonLink?: string }>(), { count: 6 })
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading' },
    text: { label: 'Intro text', input: 'textarea' },
    count: { label: 'How many programmes' },
    category: { label: 'Only this category (optional)', description: 'Exactly as written on the programmes, e.g. Environment' },
    buttonText: { label: 'Button text (optional)', description: 'e.g. All programmes' },
    buttonLink: { label: 'Button goes to', description: 'e.g. /projects' },
  },
})
const { data: list } = await useAsyncData(`block-programmes-${props.category || 'all'}-${props.count}`, () => {
  let q = queryCollection('programmes').where('published', '=', true)
  if (props.category) q = q.where('category', '=', props.category)
  return q.order('order', 'ASC').limit(Number(props.count) || 6).all()
})
</script>

<template>
  <section v-if="list?.length" class="block section">
    <div class="container">
      <div v-if="label || heading || text" class="section-header">
        <span v-if="label" class="eyebrow">{{ label }}</span>
        <h2 v-if="heading">{{ heading }}</h2>
        <p v-if="text" class="lead">{{ text }}</p>
      </div>
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1">
        <div v-for="p in list" :key="p.stem" class="col"><ProgrammeCard :p="p" /></div>
      </div>
      <p v-if="buttonText" class="mt-4 mb-0 text-center"><BlockLink :to="buttonLink || '/projects'" class="btn btn-outline-primary btn-lg">{{ buttonText }}</BlockLink></p>
    </div>
  </section>
  <BlockEmpty v-else name="Programmes List" message="no programmes to show yet. Add one in the Programmes folder; it appears here by itself." />
</template>
