<script setup lang="ts">
// Page block: the newest news posts (fills itself in).
const props = withDefaults(defineProps<{ label?: string, heading?: string, count?: number | string, programme?: string, summary?: boolean, buttonText?: string, buttonLink?: string, background?: 'white' | 'cream' }>(), { heading: 'Latest news', count: 3, buttonText: 'All news', buttonLink: '/news', background: 'cream' })
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading' },
    count: { label: 'How many posts', description: 'Use a big number, e.g. 100, to show them all' },
    summary: { label: 'Show each post\'s short description' },
    buttonText: { label: 'Button text', description: 'Leave empty for no button' },
    buttonLink: { label: 'Button goes to' },
    background: { label: 'Background: white or cream' },
    programme: { label: 'Only posts for this programme (optional)', description: 'The programme web address, e.g. table-banking' },
  },
})
const { data: news } = await useAsyncData(`block-news-${props.programme || 'all'}-${props.count}`, () => {
  let q = queryCollection('news')
  if (props.programme) q = q.where('programme', '=', props.programme)
  return q.order('date', 'DESC').limit(Number(props.count) || 3).all()
})
</script>

<template>
  <section v-if="news?.length" class="block section" :class="{ 'bg-alt': background === 'cream' }">
    <div class="container">
      <div v-if="label || heading" class="section-header"><span v-if="label" class="eyebrow">{{ label }}</span><h2 v-if="heading">{{ heading }}</h2></div>
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1">
        <div v-for="n in news" :key="n.path" class="col"><NewsCard :n="n" :summary="summary" /></div>
      </div>
      <p v-if="buttonText" class="mt-4 mb-0 text-center"><BlockLink :to="buttonLink" class="btn btn-outline-primary btn-lg">{{ buttonText }}</BlockLink></p>
    </div>
  </section>
  <BlockEmpty v-else name="Latest News" message="no news posts to show yet. Add one in the News folder; it appears here by itself." />
</template>
