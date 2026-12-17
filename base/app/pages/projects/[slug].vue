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
    <section class="bg-brand-soft pt-4 pb-5">
      <div class="container">
        <nav aria-label="Breadcrumb">
          <ol class="breadcrumb small mb-3">
            <li class="breadcrumb-item"><NuxtLink to="/" class="link-secondary">Home</NuxtLink></li>
            <li class="breadcrumb-item"><NuxtLink to="/projects" class="link-secondary">{{ site.labels.programmes }}</NuxtLink></li>
          </ol>
        </nav>
        <div class="row g-4 g-lg-5 align-items-center">
          <div class="col-lg-6">
            <span class="tag mb-2">{{ p.category }}</span>
            <h1>{{ p.title }}</h1>
            <p class="lead">{{ p.summary }}</p>
            <p v-if="p.date" class="fw-medium text-primary-emphasis mb-0">{{ p.date }}</p>
          </div>
          <div v-if="p.image" class="col-lg-6">
            <img :src="p.image" :alt="p.title" class="ratio-3x2 rounded-4" width="720" height="480">
          </div>
        </div>
      </div>
    </section>

    <section v-if="p.stats?.length" class="container stats">
      <div class="row row-cols-2 row-cols-lg-4 g-3">
        <div v-for="st in p.stats" :key="st.label" class="col"><div class="stat bg-white border"><strong>{{ st.value }}</strong><span>{{ st.label }}</span></div></div>
      </div>
    </section>

    <div class="container py-5">
      <div class="row g-4 g-lg-5">
        <div class="col-lg-8 prose">
          <template v-if="p.overview"><h2>Overview</h2><p>{{ p.overview }}</p></template>
          <template v-if="p.objectives?.length"><h2>What the programme does</h2><ul><li v-for="o in p.objectives" :key="o">{{ o }}</li></ul></template>
          <template v-if="p.methodology"><h2>How it works</h2><p>{{ p.methodology }}</p></template>
          <template v-if="p.impact"><h2>Results</h2><p>{{ p.impact }}</p></template>

          <figure v-if="p.story" class="card flex-md-row bg-alt border-0 my-4">
            <img :src="p.story.image" :alt="p.story.title" loading="lazy" class="story-img">
            <figcaption class="card-body">
              <span class="eyebrow">Member story · {{ p.story.location }}</span>
              <h3>{{ p.story.title }}</h3>
              <p class="mb-0">{{ p.story.text }}</p>
            </figcaption>
          </figure>

          <button v-if="p.video" type="button" class="btn btn-outline-primary" @click="video = p.video!">▶ Watch the video</button>

          <div v-if="p.gallery?.length" class="row row-cols-2 row-cols-md-3 g-2 mt-4">
            <div v-for="g in p.gallery" :key="g" class="col">
              <img :src="g" :alt="`${p.shortTitle} photo`" loading="lazy" class="gallery-img m-0">
            </div>
          </div>
        </div>

        <aside class="col-lg-4 d-flex flex-column gap-3 small">
          <div class="card"><div class="card-body">
            <h3>How to benefit</h3>
            <p><strong>Who can join:</strong> {{ p.eligibility }}</p>
            <p><strong>How to apply:</strong> {{ p.howToApply }}</p>
            <NuxtLink :to="site.cta.to" class="btn btn-primary">{{ site.cta.label }}</NuxtLink>
          </div></div>
          <div v-if="p.partners?.length" class="card"><div class="card-body">
            <h3>Partners</h3>
            <ul class="mb-0 ps-3"><li v-for="x in p.partners" :key="x">{{ x }}</li></ul>
          </div></div>
          <div v-if="p.sdgs?.length" class="card"><div class="card-body">
            <h3>Sustainable Development Goals</h3>
            <ul class="mb-0 ps-3"><li v-for="g in p.sdgs" :key="g.code"><strong>{{ g.code }}</strong> {{ g.name }}</li></ul>
          </div></div>
          <div v-if="s" class="card"><div class="card-body">
            <h3>Need help?</h3>
            <p class="mb-0"><a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a><br><a :href="`mailto:${s.email}`">{{ s.email }}</a><br>{{ s.officeHours }}</p>
          </div></div>
        </aside>
      </div>
    </div>

    <section v-if="others?.length" class="section bg-alt">
      <div class="container">
        <h2>More {{ site.labels.programmes.toLowerCase() }}</h2>
        <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1">
          <div v-for="o in others" :key="o.stem" class="col"><ProgrammeCard :p="o" /></div>
        </div>
      </div>
    </section>
    <VideoModal :id="video" :title="p.title" @close="video = null" />
  </article>
</template>

<style scoped>
.stats { margin-top: -28px; position: relative; }
.story-img { width: 100%; max-width: 100%; aspect-ratio: 4 / 3; object-fit: cover; margin: 0 !important; border-radius: 0 !important; }
@media (min-width: 768px) { .story-img { width: 220px; aspect-ratio: auto; } }
.gallery-img { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; border-radius: 10px; }
@media (max-width: 991.98px) { .stats { margin-top: 24px; } }
</style>
