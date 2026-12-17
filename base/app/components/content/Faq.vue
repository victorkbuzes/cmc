<script setup lang="ts">
// Page block: questions and answers that open when clicked.
const props = defineProps<{
  heading?: string
  items?: { question: string, answer: string }[]
}>()
defineStudioMeta<typeof props>({
  props: {
    heading: { label: 'Heading' },
    items: { label: 'Questions', fields: { question: { label: 'Question' }, answer: { label: 'Answer', input: 'textarea' } } },
  },
})
</script>

<template>
  <section class="block section">
    <div class="container narrow">
      <h2 v-if="heading">{{ heading }}</h2>
      <details v-for="(q, i) in items || []" :key="i">
        <summary>{{ q.question }}</summary>
        <p>{{ q.answer }}</p>
      </details>
    </div>
  </section>
</template>

<style scoped>
.narrow { max-width: 820px; }
details { border-bottom: 1px solid var(--line); padding: 14px 0; }
summary { cursor: pointer; font-weight: 600; list-style: none; display: flex; justify-content: space-between; gap: 16px; }
summary::after { content: '+'; color: var(--brand); font-size: 1.3rem; line-height: 1; }
details[open] summary::after { content: '–'; }
summary::-webkit-details-marker { display: none; }
details p { margin: 10px 0 0; color: var(--muted); white-space: pre-line; }
</style>
