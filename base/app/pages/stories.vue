<script setup lang="ts">
const { data: s } = await useSettings()
const { site } = useAppConfig()
const { data: stories } = await useAsyncData('stories', () =>
  queryCollection('stories').where('published', '=', true).where('youtubeId', '<>', '').order('order', 'ASC').all())
const video = ref<string | null>(null)
const title = ref('')
useSeoMeta({
  title: site.labels.stories,
  description: `Video stories from the communities ${site.name} works with.`,
  ogImage: () => stories.value?.[0] ? youtubeThumb(stories.value[0].youtubeId) : undefined,
})
</script>

<template>
  <div>
    <section class="page-hero"><div class="container">
      <span class="eyebrow">Voices from our communities</span>
      <h1>{{ site.labels.stories }}</h1>
    </div></section>
    <section class="section"><div class="container">
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        <div v-for="st in stories" :key="st.youtubeId" class="col"><StoryCard :s="st" @play="(id, t) => { video = id; title = t }" /></div>
      </div>
      <p v-if="s?.social.youtube" class="mt-5">
        <a :href="s.social.youtube" target="_blank" rel="noopener" class="btn btn-outline-primary btn-lg">More videos on YouTube</a>
      </p>
    </div></section>
    <VideoModal :id="video" :title="title" @close="video = null" />
  </div>
</template>
