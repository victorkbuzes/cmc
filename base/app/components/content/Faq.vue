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
  <section v-if="items?.length" class="block section">
    <div class="container" style="max-width: 820px">
      <h2 v-if="heading" class="mb-4">{{ heading }}</h2>
      <BsAccordion :items="items || []" />
    </div>
  </section>
  <BlockEmpty v-else name="Faq" />
</template>
