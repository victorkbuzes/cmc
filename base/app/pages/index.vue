<script setup lang="ts">
const absoluteUrl = useAbsoluteUrl()
const { site } = useAppConfig()
const { data: s } = await useSettings()
const { data: programmes } = await useAsyncData('home-programmes', () =>
  queryCollection('programmes').where('published', '=', true).order('order', 'ASC').limit(6).all())
// Extra homepage sections built from blocks in the editor: Pages → home
const { data: homeBlocks } = await useAsyncData('home-blocks', () => queryCollection('pages').path('/home').first())
const { data: news } = await useAsyncData('home-news', () =>
  queryCollection('news').order('date', 'DESC').limit(3).all())
const { data: stories } = await useAsyncData('home-stories', async () => {
  const all = await queryCollection('stories').where('published', '=', true).where('youtubeId', '<>', '').all()
  const ids = s.value?.homepage.featuredStories || []
  return ids.map(id => all.find(x => x.youtubeId === id)).filter(Boolean)
})

const video = ref<string | null>(null)
const videoTitle = ref('')
const play = (id: string, title: string) => { video.value = id; videoTitle.value = title }

useSeoMeta({
  title: site.name,
  description: () => s.value?.description,
  ogTitle: site.name,
  ogDescription: () => s.value?.description,
  ogImage: () => absoluteUrl(s.value?.homepage.heroImage),
})
</script>

<template>
  <div v-if="s">
    <section class="hero-grad py-5">
      <div class="container py-lg-4">
        <div class="row g-4 g-lg-5 align-items-center">
          <div class="col-lg-6">
            <span class="eyebrow">{{ s.homepage.heroLabel }}</span>
            <h1>{{ s.homepage.heroHeading }}</h1>
            <p class="lead">{{ s.homepage.heroText }}</p>
            <div class="d-flex flex-wrap gap-2 mt-4">
              <NuxtLink :to="site.cta.to" class="btn btn-light btn-lg btn-block-mobile">{{ s.homepage.heroButtonText || site.cta.label }} →</NuxtLink>
              <button v-if="s.homepage.explainerVideo" type="button" class="btn btn-glass btn-lg btn-block-mobile" @click="play(s.homepage.explainerVideo, s.homepage.explainerLabel || 'Video')">▶ {{ s.homepage.explainerLabel || 'Watch the video' }}</button>
            </div>
            <ul v-if="s.homepage.heroPoints?.length" class="hero-points list-unstyled d-flex flex-wrap gap-2 gap-md-3 mt-4 mb-0">
              <li v-for="pt in s.homepage.heroPoints" :key="pt">✓ {{ pt }}</li>
            </ul>
          </div>
          <div class="col-lg-6">
            <img :src="s.homepage.heroImage" :alt="site.name" class="ratio-3x2 rounded-4 shadow-lg" width="720" height="480">
          </div>
        </div>
      </div>
    </section>

    <section v-if="s.stats?.length" class="container stats-wrap">
      <div class="row row-cols-2 row-cols-lg-4 g-3">
        <div v-for="st in s.stats" :key="st.label" class="col"><div class="stat text-center"><strong>{{ st.value }}</strong><span>{{ st.label }}</span></div></div>
      </div>
    </section>

    <ContentRenderer v-if="homeBlocks && homeBlocks.published !== false" id="home-sections" :value="homeBlocks" class="home-blocks" />

    <section v-if="programmes?.length" class="section">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">{{ s.homepage.programmesLabel || site.labels.programmes }}</span>
          <h2>{{ s.homepage.programmesHeading }}</h2>
          <p v-if="s.homepage.programmesText" class="lead">{{ s.homepage.programmesText }}</p>
        </div>
        <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-2">
          <div v-for="p in programmes" :key="p.stem" class="col"><ProgrammeCard :p="p" /></div>
        </div>
        <p class="mt-4 text-center"><NuxtLink to="/projects" class="btn btn-outline-primary btn-lg">All {{ site.labels.programmes.toLowerCase() }}</NuxtLink></p>
      </div>
    </section>

    <section v-if="s.homepage.impact?.length" class="section bg-alt">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Impact</span>
          <h2>{{ s.homepage.impactHeading }}</h2>
        </div>
        <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1">
          <div v-for="i in s.homepage.impact" :key="i.label" class="col">
            <NuxtLink :to="i.link" class="stat impact d-block text-decoration-none"><strong>{{ i.value }}</strong><span>{{ i.label }}</span></NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <section v-if="stories?.length" class="section">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">{{ s.homepage.storiesLabel || site.labels.stories }}</span>
          <h2>{{ s.homepage.storiesHeading }}</h2>
          <p v-if="s.homepage.storiesText" class="lead">{{ s.homepage.storiesText }}</p>
        </div>
        <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1">
          <div v-for="st in stories" :key="st!.youtubeId" class="col"><StoryCard :s="st!" @play="play" /></div>
        </div>
        <p class="mt-4 text-center"><NuxtLink to="/stories" class="btn btn-outline-primary btn-lg">More stories</NuxtLink></p>
      </div>
    </section>

    <section v-if="news?.length" class="section bg-alt">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">{{ site.labels.news }}</span>
          <h2>Latest news</h2>
        </div>
        <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1">
          <div v-for="n in news" :key="n.path" class="col"><NewsCard :n="n" /></div>
        </div>
        <p class="mt-4 text-center"><NuxtLink to="/news" class="btn btn-outline-primary btn-lg">All news</NuxtLink></p>
      </div>
    </section>

    <section v-if="s.homepage.ctaHeading" class="section hero-grad text-center">
      <div class="container" style="max-width: 680px">
        <h2>{{ s.homepage.ctaHeading }}</h2>
        <p v-if="s.homepage.ctaText">{{ s.homepage.ctaText }}</p>
        <NuxtLink :to="site.cta.to" class="btn btn-light btn-lg">{{ site.cta.label }} →</NuxtLink>
      </div>
    </section>

    <FindUs v-if="s.homepage.findUsHeading" label="Find us" :heading="s.homepage.findUsHeading" :text="s.homepage.findUsText" anchor="find-us" />

    <VideoModal :id="video" :title="videoTitle" @close="video = null" />
  </div>
</template>

<style scoped>
.stats-wrap { margin-top: -28px; position: relative; }
.impact { transition: transform .15s; }
.hero-points li { font-size: .85rem; font-weight: 600; color: #fff; background: #ffffff26; border-radius: 9999px; padding: .35rem .85rem; }
.impact:hover { transform: translateY(-2px); }
@media (max-width: 991.98px) { .stats-wrap { margin-top: 24px; } }
</style>
