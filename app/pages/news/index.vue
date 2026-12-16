<script setup lang="ts">
const absoluteUrl = useAbsoluteUrl()
const { data: news } = await useAsyncData('news', () => queryCollection('news').order('date', 'DESC').all())
useSeoMeta({
  title: 'News and events',
  description: 'Latest news, trainings and events from Joyful Women Organization across Kenya.',
  ogImage: () => absoluteUrl(news.value?.[0]?.image),
})
const fmt = (d: string) => new Date(d).toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })
</script>

<template>
  <div>
    <section class="page-hero"><div class="container">
      <span class="eyebrow">News and events</span>
      <h1>Latest from the field</h1>
      <p class="lead">Trainings, launches and milestones from Joyful Women groups across Kenya.</p>
    </div></section>
    <section class="section"><div class="container grid grid-3">
      <article v-for="n in news" :key="n.path" class="card">
        <NuxtLink :to="n.path"><img :src="n.image" :alt="n.title" loading="lazy" width="640" height="400"></NuxtLink>
        <div class="card-body">
          <span class="date">{{ fmt(n.date) }} · {{ n.place }}</span>
          <h3><NuxtLink :to="n.path" class="stretch">{{ n.title }}</NuxtLink></h3>
          <p>{{ n.description }}</p>
        </div>
      </article>
    </div></section>
  </div>
</template>

<style scoped>.date { font-size: .85rem; color: var(--muted); }</style>
