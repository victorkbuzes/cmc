<script setup lang="ts">
// Page block: a history timeline (year, tag, title, text).
const props = defineProps<{
  label?: string
  heading?: string
  text?: string
  items?: { date: string, tag?: string, title: string, text?: string }[]
  anchor?: string
}>()
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading' },
    text: { label: 'Intro text', input: 'textarea' },
    items: { label: 'Milestones', fields: { date: { label: 'Year or date' }, tag: { label: 'Tag, e.g. FOUNDING (optional)' }, title: { label: 'Title' }, text: { label: 'Text', input: 'textarea' } } },
    anchor: { label: 'Link name (optional)', description: 'e.g. journey → /about#journey' },
  },
})
</script>

<template>
  <section v-if="items?.length" :id="anchor || undefined" class="block section bg-alt">
    <div class="container">
      <div v-if="label || heading || text" class="section-header">
        <span v-if="label" class="eyebrow">{{ label }}</span>
        <h2 v-if="heading">{{ heading }}</h2>
        <p v-if="text" class="lead">{{ text }}</p>
      </div>
      <ol class="timeline list-unstyled mx-auto mb-0">
        <li v-for="(it, i) in items" :key="i" class="item">
          <span class="dot" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          <div class="card"><div class="card-body">
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span class="date">{{ it.date }}</span>
              <span v-if="it.tag" class="tag">{{ it.tag }}</span>
            </div>
            <h3 class="card-title mb-2">{{ it.title }}</h3>
            <p v-if="it.text" class="card-text mb-0">{{ it.text }}</p>
          </div></div>
        </li>
      </ol>
    </div>
  </section>
  <BlockEmpty v-else name="Timeline" />
</template>

<style scoped>
.timeline { max-width: 860px; position: relative; padding-left: 0; }
.timeline::before { content: ''; position: absolute; left: 25px; top: 8px; bottom: 8px; width: 3px; border-radius: 3px; background: var(--line); }
.item { position: relative; padding-left: 72px; margin-bottom: 1.25rem; }
.item:last-child { margin-bottom: 0; }
.dot { position: absolute; left: 0; top: 14px; width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: var(--grad); color: #fff; font-weight: 800; box-shadow: var(--shadow-brand); }
.date { font-weight: 800; color: var(--brand); font-size: 1rem; }
@media (max-width: 575.98px) { .item { padding-left: 56px; } .dot { width: 40px; height: 40px; font-size: .85rem; } .timeline::before { left: 19px; } }
</style>
