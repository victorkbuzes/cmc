<script setup lang="ts">
const absoluteUrl = useAbsoluteUrl()
const route = useRoute()
const { site } = useAppConfig()
const slug = route.params.slug as string
const { data: s } = await useSettings()
const { data: p } = await useAsyncData(`programme-${slug}`, async () => {
  const all = await queryCollection('programmes').where('published', '=', true).all()
  return all.find(x => slugOf(x) === slug)
    // Old addresses: if a copy kept the same old addresses, the original (shortest file name) wins
    || [...all].sort((x, y) => x.stem.length - y.stem.length).find(x => x.aliases?.includes(slug)) || null
})
if (!p.value) throw createError({ statusCode: 404, statusMessage: 'Programme not found', fatal: true })
// Old or alternative address → send to the main one
if (slugOf(p.value) !== slug) await navigateTo(`/projects/${slugOf(p.value)}`, { redirectCode: 301 })

const { data: others } = await useAsyncData(`programme-others-${slug}`, () =>
  queryCollection('programmes').where('published', '=', true).where('stem', '<>', p.value!.stem).order('order', 'ASC').limit(3).all())

const video = ref<string | null>(null)

useSeoMeta({
  title: () => p.value?.title,
  description: () => p.value?.summary,
  ogTitle: () => p.value?.title,
  ogDescription: () => p.value?.summary,
  ogImage: () => absoluteUrl(p.value?.image),
  ogType: 'article',
})
</script>

<template>
  <article v-if="p">
    <section class="phero">
      <div class="container phero-in">
        <div>
          <nav class="crumbs" aria-label="Breadcrumb"><NuxtLink to="/">Home</NuxtLink> / <NuxtLink to="/projects">{{ site.labels.programmes }}</NuxtLink></nav>
          <span class="tag">{{ p.category }}</span>
          <h1>{{ p.title }}</h1>
          <p class="lead">{{ p.summary }}</p>
          <p v-if="p.date" class="period">{{ p.date }}</p>
        </div>
        <img v-if="p.image" :src="p.image" :alt="p.title" width="720" height="480">
      </div>
    </section>

    <section v-if="p.stats?.length" class="container stats">
      <div class="grid grid-4">
        <div v-for="st in p.stats" :key="st.label" class="stat"><strong>{{ st.value }}</strong><span>{{ st.label }}</span></div>
      </div>
    </section>

    <div class="container body">
      <div class="main prose">
        <template v-if="p.overview"><h2>Overview</h2><p>{{ p.overview }}</p></template>
        <template v-if="p.objectives?.length"><h2>What the programme does</h2><ul><li v-for="o in p.objectives" :key="o">{{ o }}</li></ul></template>
        <template v-if="p.methodology"><h2>How it works</h2><p>{{ p.methodology }}</p></template>
        <template v-if="p.impact"><h2>Results</h2><p>{{ p.impact }}</p></template>

        <figure v-if="p.story" class="story">
          <img :src="p.story.image" :alt="p.story.title" loading="lazy">
          <figcaption>
            <span class="eyebrow">Member story · {{ p.story.location }}</span>
            <h3>{{ p.story.title }}</h3>
            <p>{{ p.story.text }}</p>
          </figcaption>
        </figure>

        <button v-if="p.video" class="btn btn-ghost" @click="video = p.video!">▶ Watch the video</button>

        <div v-if="p.gallery?.length" class="gallery">
          <img v-for="g in p.gallery" :key="g" :src="g" :alt="`${p.shortTitle} photo`" loading="lazy">
        </div>
      </div>

      <aside class="side">
        <div class="box">
          <h3>How to benefit</h3>
          <p><strong>Who can join:</strong> {{ p.eligibility }}</p>
          <p><strong>How to apply:</strong> {{ p.howToApply }}</p>
          <NuxtLink :to="site.cta.to" class="btn btn-primary">{{ site.cta.label }}</NuxtLink>
        </div>
        <div v-if="p.partners?.length" class="box">
          <h3>Partners</h3>
          <ul><li v-for="x in p.partners" :key="x">{{ x }}</li></ul>
        </div>
        <div v-if="p.sdgs?.length" class="box">
          <h3>Sustainable Development Goals</h3>
          <ul><li v-for="g in p.sdgs" :key="g.code"><strong>{{ g.code }}</strong> {{ g.name }}</li></ul>
        </div>
        <div v-if="s" class="box">
          <h3>Need help?</h3>
          <p><a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a><br><a :href="`mailto:${s.email}`">{{ s.email }}</a><br>{{ s.officeHours }}</p>
        </div>
      </aside>
    </div>

    <section v-if="others?.length" class="section alt">
      <div class="container">
        <h2>More {{ site.labels.programmes.toLowerCase() }}</h2>
        <div class="grid grid-3" style="margin-top:20px"><ProgrammeCard v-for="o in others" :key="o.stem" :p="o" /></div>
      </div>
    </section>
    <VideoModal :id="video" :title="p.title" @close="video = null" />
  </article>
</template>

<style scoped>
.phero { background: var(--brand-soft); padding: 36px 0 56px; }
.phero-in { display: grid; grid-template-columns: 1.1fr 1fr; gap: 36px; align-items: center; }
.phero img { border-radius: 18px; aspect-ratio: 3 / 2; object-fit: cover; width: 100%; }
.crumbs { font-size: .85rem; margin-bottom: 14px; color: var(--muted); }
.crumbs a { color: var(--muted); }
.period { font-weight: 500; color: var(--brand-dark); }
.stats { margin-top: -28px; }
.stats .stat { background: #fff; border: 1px solid var(--line); }
.body { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 48px; padding: 48px 0 64px; }
.story { margin: 2em 0; background: var(--bg-alt); border-radius: var(--radius); overflow: hidden; display: grid; grid-template-columns: 220px 1fr; }
.story img { margin: 0; border-radius: 0; height: 100%; object-fit: cover; }
.story figcaption { padding: 20px; }
.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; margin-top: 28px; }
.gallery img { margin: 0; aspect-ratio: 4 / 3; object-fit: cover; width: 100%; border-radius: 10px; }
.side { display: flex; flex-direction: column; gap: 16px; }
.box { border: 1px solid var(--line); border-radius: var(--radius); padding: 20px; font-size: .93rem; }
.box ul { padding-left: 1.1em; margin: 0; }
@media (max-width: 900px) {
  .phero-in, .body { grid-template-columns: 1fr; }
  .story { grid-template-columns: 1fr; }
  .stats { margin-top: 24px; }
}
</style>
