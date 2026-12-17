<script setup lang="ts">
// Link used by page blocks: internal addresses use the router, outside links open in a new tab.
const props = defineProps<{ to?: string }>()
const external = computed(() => /^(https?:|mailto:|tel:)/.test(props.to || ''))
</script>

<template>
  <a v-if="external" :href="to" target="_blank" rel="noopener"><slot /></a>
  <NuxtLink v-else :to="to || '/'"><slot /></NuxtLink>
</template>
