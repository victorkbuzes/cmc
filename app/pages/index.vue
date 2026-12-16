<script setup lang="ts">
const absoluteUrl = useAbsoluteUrl()
const { data: s } = await useSettings()
const { data: programmes } = await useAsyncData('home-programmes', () =>
  queryCollection('programmes').where('published', '=', true).order('order', 'ASC').limit(6).all())
const { data: news } = await useAsyncData('home-news', () =>
  queryCollection('news').order('date', 'DESC').limit(3).all())
const { data: stories } = await useAsyncData('home-stories', async () => {
  const all = await queryCollection('stories').where('published', '=', true).all()
  const ids = s.value?.homepage.featuredStories || []
  return ids.map(id => all.find(x => x.youtubeId === id)).filter(Boolean)
})

const video = ref<string | null>(null)
const videoTitle = ref('')
const play = (id: string, title: string) => { video.value = id; videoTitle.value = title }

useSeoMeta({
  title: 'Joyful Women Organization',
  description: () => `Joyful Women Organization (JoyWo) empowers ${s.value?.members} women in ${s.value?.counties} counties through Table Banking, clean cooking, kitchen gardens, agroforestry and digital skills.`,
  ogTitle: 'Joyful Women Organization (JoyWo)',
  ogDescription: 'Women economic empowerment and financial inclusion across Kenya through Table Banking.',
  ogImage: () => absoluteUrl(s.value?.homepage.heroImage),
})
const fmt = (d: string) => new Date(d).toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })
</script>

<template>
  <div v-if="s">
    <section class="hero">
      <div class="container hero-in">
        <div>
          <span class="eyebrow">{{ s.homepage.heroLabel }}</span>
          <h1>{{ s.homepage.heroHeading }}</h1>
          <p class="lead">{{ s.homepage.heroText }}</p>
          <div class="ctas">
            <NuxtLink to="/how-to-join" class="btn btn-primary">Join a Table Banking group</NuxtLink>
            <button class="btn btn-ghost" @click="play(s.homepage.explainerVideo, 'Table Banking explained')">▶ How Table Banking works</button>
          </div>
        </div>
        <img :src="s.homepage.heroImage" alt="Joyful Women members with H.E. Mama Rachel Ruto" class="hero-img" width="720" height="480">
      </div>
    </section>

    <section class="container stats-wrap">
      <div class="grid grid-4">
        <div class="stat"><strong>{{ s.members }}</strong><span>Members</span></div>
        <div class="stat"><strong>{{ s.counties }}</strong><span>Counties</span></div>
        <div class="stat"><strong>{{ s.revolvingFund }}</strong><span>Revolving fund</span></div>
        <div class="stat"><strong>{{ s.membersPerTable }}</strong><span>Women per table</span></div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <span class="eyebrow">Our programmes</span>
        <h2>Beyond table banking</h2>
        <p class="lead">Practical programmes that improve women's incomes, health and environment.</p>
        <div class="grid grid-3" style="margin-top:28px">
          <ProgrammeCard v-for="p in programmes" :key="p.slug" :p="p" />
        </div>
        <p style="margin-top:28px"><NuxtLink to="/projects" class="btn btn-ghost">All programmes</NuxtLink></p>
      </div>
    </section>

    <section class="section alt">
      <div class="container">
        <span class="eyebrow">Impact</span>
        <h2>{{ s.homepage.impactHeading }}</h2>
        <div class="grid grid-3" style="margin-top:24px">
          <NuxtLink v-for="i in s.homepage.impact" :key="i.label" :to="i.link" class="stat impact">
            <strong>{{ i.value }}</strong><span>{{ i.label }}</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <section v-if="stories?.length" class="section">
      <div class="container">
        <span class="eyebrow">Member stories</span>
        <h2>Women transforming their households</h2>
        <div class="grid grid-3" style="margin-top:24px">
          <StoryCard v-for="st in stories" :key="st!.youtubeId" :s="st!" @play="play" />
        </div>
        <p style="margin-top:28px"><NuxtLink to="/stories" class="btn btn-ghost">More stories</NuxtLink></p>
      </div>
    </section>

    <section v-if="news?.length" class="section alt">
      <div class="container">
        <span class="eyebrow">News and events</span>
        <h2>Latest from the field</h2>
        <div class="grid grid-3" style="margin-top:24px">
          <article v-for="n in news" :key="n.path" class="card">
            <NuxtLink :to="n.path"><img :src="n.image" :alt="n.title" loading="lazy" width="640" height="400"></NuxtLink>
            <div class="card-body">
              <span class="date">{{ fmt(n.date) }} · {{ n.place }}</span>
              <h3><NuxtLink :to="n.path" class="stretch">{{ n.title }}</NuxtLink></h3>
            </div>
          </article>
        </div>
        <p style="margin-top:28px"><NuxtLink to="/news" class="btn btn-ghost">All news</NuxtLink></p>
      </div>
    </section>

    <section class="section join">
      <div class="container join-in">
        <h2>Bring Table Banking to your community</h2>
        <p>Gather 15–20 women and register your group. A Joyful Women field officer will train you.</p>
        <NuxtLink to="/how-to-join" class="btn btn-white">Register your interest</NuxtLink>
      </div>
    </section>

    <VideoModal :id="video" :title="videoTitle" @close="video = null" />
  </div>
</template>

<style scoped>
.hero { background: var(--brand-soft); padding: clamp(40px, 6vw, 80px) 0; }
.hero-in { display: grid; grid-template-columns: 1.1fr 1fr; gap: 40px; align-items: center; }
.hero-img { border-radius: 20px; aspect-ratio: 3 / 2; object-fit: cover; width: 100%; }
.ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
.stats-wrap { margin-top: -28px; position: relative; }
.stats-wrap .stat { background: #fff; border: 1px solid var(--line); }
.impact { text-decoration: none; transition: transform .15s; }
.impact:hover { transform: translateY(-2px); }
.date { font-size: .85rem; color: var(--muted); }
.join { background: var(--brand); color: #fff; text-align: center; }
.join-in { max-width: 680px; }
.join p { opacity: .95; }
@media (max-width: 860px) { .hero-in { grid-template-columns: 1fr; } .stats-wrap { margin-top: 24px; } }
</style>
