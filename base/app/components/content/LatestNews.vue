<script setup lang="ts">
// Page block: the newest news posts (fills itself in).
const props = withDefaults(defineProps<{ heading?: string, count?: number, programme?: string }>(), { heading: 'Latest news', count: 3 })
defineStudioMeta<typeof props>({
  props: {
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
  <section v-if="news?.length" class="block section alt">
    <div class="container">
      <h2>{{ heading }}</h2>
      <div class="grid grid-3 list">
        <article v-for="n in news" :key="n.path" class="card">
          <NuxtLink v-if="n.image" :to="n.path"><img :src="n.image" :alt="n.title" loading="lazy" width="640" height="400"></NuxtLink>
          <div class="card-body">
            <span class="date">{{ datePlace(n) }}</span>
            <h3><NuxtLink :to="n.path" class="stretch">{{ n.title }}</NuxtLink></h3>
          </div>
        </article>
      </div>
      <p class="all"><NuxtLink to="/news" class="btn btn-ghost">All {{ site.labels.news.toLowerCase() }}</NuxtLink></p>
    </div>
  </section>
</template>

<style scoped>
.list { margin-top: 20px; }
.card img { aspect-ratio: 16 / 10; object-fit: cover; width: 100%; height: auto; }
.date { color: var(--muted); font-size: .85rem; }
.all { margin-top: 24px; }
</style>
