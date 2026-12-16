<script setup lang="ts">
const { data: s } = await useSettings()
const { data: stories } = await useAsyncData('stories', () =>
  queryCollection('stories').where('published', '=', true).order('order', 'ASC').all())
const video = ref<string | null>(null)
const title = ref('')
useSeoMeta({
  title: 'Member stories',
  description: 'Video stories from Joyful Women members across Kenya whose lives changed through table banking.',
  ogImage: () => stories.value?.[0] ? youtubeThumb(stories.value[0].youtubeId) : undefined,
})
</script>

<template>
  <div>
    <section class="page-hero"><div class="container">
      <span class="eyebrow">Voices of our members</span>
      <h1>Stories of transformation</h1>
      <p class="lead">Women from across Kenya share how table banking changed their households.</p>
    </div></section>
    <section class="section"><div class="container">
      <div class="grid grid-3">
        <StoryCard v-for="st in stories" :key="st.youtubeId" :s="st" @play="(id, t) => { video = id; title = t }" />
      </div>
      <p v-if="s?.social.youtube" style="margin-top:32px">
        <a :href="s.social.youtube" target="_blank" rel="noopener" class="btn btn-ghost">More videos on YouTube</a>
      </p>
    </div></section>
    <VideoModal :id="video" :title="title" @close="video = null" />
  </div>
</template>
