<script setup lang="ts">
// Shown in place of a block whose fields are still empty — only in the editor preview and on
// staging, so staff can see where it is. Visitors to the live site never see it.
defineProps<{ name: string, message?: string }>()
const show = useRuntimeConfig().public.isStaging || import.meta.dev
</script>

<template>
  <div v-if="show" class="block block-empty container my-4">
    <div class="border border-2 border-dashed rounded-3 p-4 text-center text-secondary small" style="border-style: dashed !important">
      <strong>{{ name }}</strong>: {{ message || 'click this block in the editor and fill in its fields.' }}
    </div>
  </div>
</template>
