<script setup lang="ts">
// Bootstrap accordion (questions that open when clicked), driven by Vue so no Bootstrap JavaScript is needed.
const props = defineProps<{ items: { question: string, answer: string }[] }>()
const open = ref<number | null>(null)
const uid = useId()
</script>

<template>
  <div class="accordion">
    <div v-for="(q, i) in props.items" :key="i" class="accordion-item">
      <h3 class="accordion-header">
        <button
          type="button" class="accordion-button" :class="{ collapsed: open !== i }"
          :aria-expanded="open === i" :aria-controls="`${uid}-${i}`" @click="open = open === i ? null : i"
        >
          {{ q.question }}
        </button>
      </h3>
      <div :id="`${uid}-${i}`" class="accordion-collapse collapse" :class="{ show: open === i }">
        <div class="accordion-body text-secondary" style="white-space: pre-line">{{ q.answer }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.accordion { --bs-accordion-active-bg: var(--brand-soft); --bs-accordion-active-color: var(--brand-dark); --bs-accordion-btn-focus-box-shadow: 0 0 0 .25rem rgba(var(--bs-primary-rgb), .18); --bs-accordion-border-radius: var(--radius); --bs-accordion-inner-border-radius: calc(var(--radius) - 1px); }
.accordion-button { font-weight: 600; font-size: 1rem; }
</style>
