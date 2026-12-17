<script setup lang="ts">
// The homepage is the page "index" in the editor (content/pages/index.md), built from blocks in the
// same order as they appear on the site: Hero, Numbers, What is Table Banking, … , Find us.
const absoluteUrl = useAbsoluteUrl()
const { site } = useAppConfig()
const { data: s } = await useSettings()
const { data: page } = await useAsyncData('home-page', () => queryCollection('pages').path('/').first())
if (!page.value) throw createError({ statusCode: 500, statusMessage: 'Homepage missing: add content/pages/index.md', fatal: true })

// Photo for WhatsApp/Facebook previews: the page's header photo, or the first Hero block's photo
const firstImage = computed(() => {
  const find = (n: unknown): string | undefined => {
    if (!Array.isArray(n)) return
    const props = n[1] as Record<string, unknown> | undefined
    if (n[0] === 'hero' && typeof props?.image === 'string') return props.image
    for (const c of n.slice(2)) { const f = find(c); if (f) return f }
  }
  for (const n of (page.value?.body as { value?: unknown[] } | undefined)?.value || []) { const f = find(n); if (f) return f }
})

useSeoMeta({
  title: site.name,
  description: () => page.value?.description || s.value?.description,
  ogTitle: site.name,
  ogDescription: () => page.value?.description || s.value?.description,
  ogImage: () => absoluteUrl(page.value?.image || firstImage.value),
})
</script>

<template>
  <ContentRenderer v-if="page" :value="page" class="home-blocks" />
</template>
