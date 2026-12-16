<script setup lang="ts">
const { data: s } = await useSettings()
const { site } = useAppConfig()
const topics = site.contactTopics?.length ? site.contactTopics : ['General question', 'Partnership', 'Media', 'Other']
useSeoMeta({ title: 'Contact us', description: () => `Contact ${site.name}: ${s.value?.phone}, ${s.value?.email}, ${s.value?.address}.` })

const form = reactive({ fullName: '', email: '', phone: '', topic: '', message: '', consent: false, website: '' })
const errors = ref<Record<string, string[] | undefined>>({})
const state = ref<'idle' | 'sending' | 'done' | 'error'>('idle')

async function submit() {
  const check = contactSchema.safeParse(form)
  errors.value = check.success ? {} : check.error.flatten().fieldErrors
  if (!check.success) return
  state.value = 'sending'
  try { await $fetch('/api/contact', { method: 'POST', body: form }); state.value = 'done' }
  catch (e: any) { state.value = 'error'; errors.value = e?.data?.data || {} }
}
</script>

<template>
  <div>
    <section class="page-hero"><div class="container">
      <span class="eyebrow">Get in touch</span>
      <h1>Contact {{ site.name }}</h1>
      <p class="lead">Questions about our work or partnering with us? We are here to help.</p>
    </div></section>

    <section class="section"><div class="container two">
      <div v-if="s" class="info">
        <div class="stat"><span>Head office</span><strong class="sm">{{ s.address }}</strong><span>{{ s.postalAddress }}</span></div>
        <div class="stat"><span>Phone</span><strong class="sm"><a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a></strong><span>{{ s.officeHours }}</span></div>
        <div class="stat"><span>Email</span><strong class="sm"><a :href="`mailto:${s.email}`">{{ s.email }}</a></strong><span>Enquiries and partnerships</span></div>
      </div>

      <div class="formbox">
        <div v-if="state === 'done'" class="notice ok" role="status"><strong>Message sent.</strong> We usually reply within two working days.</div>
        <form v-else novalidate @submit.prevent="submit">
          <div v-if="state === 'error'" class="notice err" role="alert">We couldn't send your message. Please try again or email {{ s?.email }}.</div>
          <div class="field"><label for="c-name">Full name *</label><input id="c-name" v-model="form.fullName" autocomplete="name"><span v-if="errors.fullName" class="error">{{ errors.fullName[0] }}</span></div>
          <div class="row">
            <div class="field"><label for="c-email">Email *</label><input id="c-email" v-model="form.email" type="email" autocomplete="email"><span v-if="errors.email" class="error">{{ errors.email[0] }}</span></div>
            <div class="field"><label for="c-phone">Phone</label><input id="c-phone" v-model="form.phone" type="tel" placeholder="0712 345 678"><span v-if="errors.phone" class="error">{{ errors.phone[0] }}</span></div>
          </div>
          <div class="field"><label for="c-topic">Topic *</label>
            <select id="c-topic" v-model="form.topic"><option value="" disabled>Choose a topic</option><option v-for="t in topics" :key="t" :value="t">{{ t }}</option></select>
            <span v-if="errors.topic" class="error">{{ errors.topic[0] }}</span></div>
          <div class="field"><label for="c-msg">Message *</label><textarea id="c-msg" v-model="form.message" rows="5" /><span v-if="errors.message" class="error">{{ errors.message[0] }}</span></div>
          <div class="hp" aria-hidden="true"><label for="c-website">Leave this empty</label><input id="c-website" v-model="form.website" tabindex="-1" autocomplete="off"></div>
          <label class="check"><input v-model="form.consent" type="checkbox"><span>I agree that {{ site.name }} may store my details to reply, as described in the <NuxtLink to="/privacy">privacy policy</NuxtLink>. *</span></label>
          <span v-if="errors.consent" class="error" style="display:block;margin:-8px 0 12px">{{ errors.consent[0] }}</span>
          <button class="btn btn-primary" :disabled="state === 'sending'">{{ state === 'sending' ? 'Sending…' : 'Send message' }}</button>
        </form>
      </div>
    </div></section>

    <section v-if="s?.mapQuery" class="map">
      <iframe :title="`${site.name} office on Google Maps`" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
        :src="`https://maps.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&t=m&z=15&output=embed`" />
    </section>
  </div>
</template>

<style scoped>
.two { display: grid; grid-template-columns: 1fr 1.4fr; gap: 40px; align-items: start; }
.info { display: grid; gap: 14px; }
.info .stat { display: flex; flex-direction: column; gap: 2px; }
.sm { font-size: 1.05rem !important; }
.formbox { background: #fff; border: 1px solid var(--line); border-radius: var(--radius); padding: clamp(18px, 3vw, 28px); }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.error { color: #b3261e; font-size: .85rem; }
.map iframe { width: 100%; height: 380px; border: 0; display: block; }
@media (max-width: 800px) { .two, .row { grid-template-columns: 1fr; gap: 0 14px; } }
</style>
