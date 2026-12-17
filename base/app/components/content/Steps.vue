<script setup lang="ts">
// Page block: numbered points (01, 02, 03…), e.g. "What is Table Banking?"
const props = defineProps<{
  label?: string
  heading?: string
  text?: string
  items?: { title: string, text?: string }[]
  buttonText?: string
  buttonLink?: string
  anchor?: string
}>()
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading' },
    text: { label: 'Intro text', input: 'textarea' },
    items: { label: 'Points', fields: { title: { label: 'Title' }, text: { label: 'Text', input: 'textarea' } } },
    buttonText: { label: 'Button text (optional)' },
    buttonLink: { label: 'Button goes to' },
    anchor: { label: 'Link name (optional)', description: 'Lets other pages link straight here, e.g. table-banking → /#table-banking' },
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
      <div class="row row-cols-1 g-4" :class="(items || []).length === 4 ? 'row-cols-md-2 row-cols-lg-4' : 'row-cols-md-3'">
        <div v-for="(it, i) in items || []" :key="i" class="col">
          <div class="card card-hover h-100 step"><div class="card-body">
            <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
            <h3 class="card-title mt-3 mb-2">{{ it.title }}</h3>
            <p v-if="it.text" class="card-text mb-0">{{ it.text }}</p>
          </div></div>
        </div>
      </div>
      <p v-if="buttonText" class="text-center mt-4 mb-0"><BlockLink :to="buttonLink" class="btn btn-primary btn-lg">{{ buttonText }} →</BlockLink></p>
    </div>
  </section>
  <BlockEmpty v-else name="Steps" />
</template>

<style scoped>
.step .card-body { padding: 1.75rem; }
.num { display: inline-grid; place-items: center; width: 52px; height: 52px; border-radius: var(--radius); background: var(--grad); color: #fff; font-weight: 800; font-size: 1.1rem; box-shadow: var(--shadow-brand); }
</style>
