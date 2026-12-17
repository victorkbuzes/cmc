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
  <section class="block section">
    <div class="container">
      <h2 v-if="heading">{{ heading }}</h2>
      <div class="grid grid-4 nums">
        <div v-for="(it, i) in items || []" :key="i" class="stat"><strong>{{ it.value }}</strong><span>{{ it.label }}</span></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.nums { margin-top: 12px; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); }
.stat strong { display: block; font-size: clamp(1.6rem, 3vw, 2.2rem); color: var(--brand-dark); line-height: 1.2; }
.stat span { color: var(--muted); }
</style>
