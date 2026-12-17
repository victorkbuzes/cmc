<script setup lang="ts">
// Page block: the organisation's address, phone, email and hours (taken from Settings), with a map.
const props = withDefaults(defineProps<{ label?: string, heading?: string, text?: string, map?: boolean, anchor?: string }>(), { map: true })
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading' },
    text: { label: 'Intro text', input: 'textarea' },
    map: { label: 'Show the map' },
    anchor: { label: 'Link name (optional)' },
  },
})
</script>

<template>
  <FindUs v-bind="props" />
</template>
