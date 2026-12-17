<script setup lang="ts">
// Bootstrap modal with a YouTube player, opened by setting `id`.
const props = defineProps<{ id: string | null, title?: string }>()
const emit = defineEmits<{ close: [] }>()
const closeBtn = ref<HTMLButtonElement>()
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') emit('close') }
watch(() => props.id, async (id) => {
  if (import.meta.server) return
  document.body.classList.toggle('modal-open', !!id)
  if (id) { window.addEventListener('keydown', onKey); await nextTick(); closeBtn.value?.focus() }
  else window.removeEventListener('keydown', onKey)
})
onBeforeUnmount(() => { if (import.meta.client) { window.removeEventListener('keydown', onKey); document.body.classList.remove('modal-open') } })
</script>

<template>
  <Teleport to="body">
    <template v-if="id">
      <div class="modal d-block" tabindex="-1" role="dialog" aria-modal="true" :aria-label="title || 'Video'" @click.self="emit('close')">
        <div class="modal-dialog modal-xl modal-dialog-centered">
          <div class="modal-content bg-black border-0">
            <div class="modal-header border-0 py-2">
              <h2 class="modal-title fs-6 text-white text-truncate">{{ title }}</h2>
              <button ref="closeBtn" type="button" class="btn-close btn-close-white" aria-label="Close video" @click="emit('close')" />
            </div>
            <div class="ratio ratio-16x9">
              <iframe :src="`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`" :title="title || 'Video'"
                allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen />
            </div>
          </div>
        </div>
      </div>
      <div class="modal-backdrop show" />
    </template>
  </Teleport>
</template>
