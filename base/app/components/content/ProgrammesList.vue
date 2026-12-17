<script setup lang="ts">
// Page block: programme cards (fills itself in from the Programmes section).
const props = withDefaults(defineProps<{ heading?: string, text?: string, count?: number, category?: string }>(), { count: 6 })
defineStudioMeta<typeof props>({
  props: {
    heading: { label: 'Heading' },
    text: { label: 'Intro text', input: 'textarea' },
    count: { label: 'How many programmes' },
    category: { label: 'Only this category (optional)', description: 'Exactly as written on the programmes, e.g. Environment' },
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
      <h2 v-if="heading">{{ heading }}</h2>
      <p v-if="text" class="lead">{{ text }}</p>
      <div class="grid grid-3 list">
        <ProgrammeCard v-for="p in list" :key="p.stem" :p="p" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.list { margin-top: 20px; }
</style>
