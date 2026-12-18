<script setup lang="ts">
// Page block: member video stories (from the Stories section). Pick which ones, or show the first few.
const props = withDefaults(defineProps<{
  label?: string
  heading?: string
  text?: string
  stories?: string[]
  count?: number | string
  buttonText?: string
  buttonLink?: string
}>(), { count: 3, buttonText: 'More stories', buttonLink: '/stories' })
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading' },
    text: { label: 'Intro text', input: 'textarea' },
    stories: { label: 'Which stories (optional)', description: 'YouTube IDs of the stories to show, in order. Empty = the first ones on the Stories page' },
    count: { label: 'How many (when none are picked)' },
    buttonText: { label: 'Button text' },
    buttonLink: { label: 'Button goes to' },
  },
})
const { data: list } = await useAsyncData(`block-stories-${(props.stories || []).join(',')}-${props.count}`, async () => {
  const all = await queryCollection('stories').where('published', '=', true).where('youtubeId', '<>', '').order('order', 'ASC').all()
  const picked = (props.stories || []).map(id => all.find(x => x.youtubeId === id)).filter(x => !!x)
  return picked.length ? picked : all.slice(0, Number(props.count) || 3)
})
const video = ref<string | null>(null)
const title = ref('')
</script>

<template>
  <section v-if="list?.length" class="block section">
    <div class="container">
      <div v-if="label || heading || text" class="section-header">
        <span v-if="label" class="eyebrow">{{ label }}</span>
        <h2 v-if="heading">{{ heading }}</h2>
        <p v-if="text" class="lead">{{ text }}</p>
      </div>
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1 justify-content-center">
        <div v-for="st in list" :key="st.youtubeId" class="col"><StoryCard :s="st" @play="(id, t) => { video = id; title = t }" /></div>
      </div>
      <p v-if="buttonText" class="mt-4 mb-0 text-center"><BlockLink :to="buttonLink" class="btn btn-outline-primary btn-lg">{{ buttonText }}</BlockLink></p>
    </div>
    <VideoModal :id="video" :title="title" @close="video = null" />
  </section>
  <BlockEmpty v-else name="Stories List" message="no stories to show yet. Add one in the Stories folder (and turn on Show on website); it appears here by itself." />
</template>
