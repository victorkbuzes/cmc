<script setup lang="ts">
const props = defineProps<{ id: string | null, title?: string }>()
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
watch(() => props.id, (id) => {
  if (!dialog.value) return
  if (id && !dialog.value.open) dialog.value.showModal()
  if (!id && dialog.value.open) dialog.value.close()
})
</script>

<template>
  <dialog ref="dialog" class="vm" :aria-label="title || 'Video'" @close="emit('close')" @click.self="emit('close')">
    <button class="x" aria-label="Close video" @click="emit('close')">×</button>
    <div class="frame">
      <iframe v-if="id" :src="`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`" :title="title || 'Video'"
        allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen />
    </div>
  </dialog>
</template>

<style scoped>
.vm { border: 0; padding: 0; width: min(960px, 94vw); background: #000; border-radius: 12px; overflow: visible; }
.vm::backdrop { background: rgb(0 0 0 / .75); }
.frame { aspect-ratio: 16 / 9; }
iframe { width: 100%; height: 100%; border: 0; border-radius: 12px; }
.x { position: absolute; top: -44px; right: 0; background: none; border: 0; color: #fff; font-size: 2rem; cursor: pointer; }
</style>
