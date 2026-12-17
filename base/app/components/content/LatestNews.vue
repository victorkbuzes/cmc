<script setup lang="ts">
// Page block: the newest news posts (fills itself in).
const props = withDefaults(defineProps<{ label?: string, heading?: string, count?: number | string, programme?: string }>(), { heading: 'Latest news', count: 3 })
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading' },
    count: { label: 'How many posts' },
    programme: { label: 'Only posts for this programme (optional)', description: 'The programme web address, e.g. table-banking' },
  },
})
const { site } = useAppConfig()
const { data: news } = await useAsyncData(`block-news-${props.programme || 'all'}-${props.count}`, () => {
  let q = queryCollection('news')
  if (props.programme) q = q.where('programme', '=', props.programme)
  return q.order('date', 'DESC').limit(Number(props.count) || 3).all()
})
</script>

<template>
  <section v-if="news?.length" class="block section bg-alt">
    <div class="container">
      <div class="section-header"><span v-if="label" class="eyebrow">{{ label }}</span><h2>{{ heading }}</h2></div>
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1">
        <div v-for="n in news" :key="n.path" class="col"><NewsCard :n="n" /></div>
      </div>
      <p class="mt-4 mb-0 text-center"><NuxtLink to="/news" class="btn btn-outline-primary btn-lg">All {{ site.labels.news.toLowerCase() }}</NuxtLink></p>
    </div>
  </section>
</template>
