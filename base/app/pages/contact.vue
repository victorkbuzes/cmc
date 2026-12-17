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

    <section class="section"><div class="container">
      <div class="row g-4 g-lg-5 align-items-start">
        <div v-if="s" class="col-lg-5 d-grid gap-3">
          <div class="stat"><span>Head office</span><strong class="fs-6">{{ s.address }}</strong><span>{{ s.postalAddress }}</span></div>
          <div class="stat"><span>Phone</span><strong class="fs-6"><a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a></strong><span>{{ s.officeHours }}</span></div>
          <div class="stat"><span>Email</span><strong class="fs-6"><a :href="`mailto:${s.email}`">{{ s.email }}</a></strong><span>Enquiries and partnerships</span></div>
        </div>

        <div class="col-lg-7">
          <div class="card"><div class="card-body p-4">
            <div v-if="state === 'done'" class="alert alert-success mb-0" role="status"><strong>Message sent.</strong> We usually reply within two working days.</div>
            <form v-else novalidate @submit.prevent="submit">
              <div v-if="state === 'error'" class="alert alert-danger" role="alert">We couldn't send your message. Please try again or email {{ s?.email }}.</div>
              <div class="mb-3">
                <label for="c-name" class="form-label">Full name *</label>
                <input id="c-name" v-model="form.fullName" class="form-control" :class="{ 'is-invalid': errors.fullName }" autocomplete="name">
                <div v-if="errors.fullName" class="invalid-feedback">{{ errors.fullName[0] }}</div>
              </div>
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label for="c-email" class="form-label">Email *</label>
                  <input id="c-email" v-model="form.email" type="email" class="form-control" :class="{ 'is-invalid': errors.email }" autocomplete="email">
                  <div v-if="errors.email" class="invalid-feedback">{{ errors.email[0] }}</div>
                </div>
                <div class="col-md-6">
                  <label for="c-phone" class="form-label">Phone</label>
                  <input id="c-phone" v-model="form.phone" type="tel" class="form-control" :class="{ 'is-invalid': errors.phone }" placeholder="0712 345 678">
                  <div v-if="errors.phone" class="invalid-feedback">{{ errors.phone[0] }}</div>
                </div>
              </div>
              <div class="mb-3">
                <label for="c-topic" class="form-label">Topic *</label>
                <select id="c-topic" v-model="form.topic" class="form-select" :class="{ 'is-invalid': errors.topic }"><option value="" disabled>Choose a topic</option><option v-for="t in topics" :key="t" :value="t">{{ t }}</option></select>
                <div v-if="errors.topic" class="invalid-feedback">{{ errors.topic[0] }}</div>
              </div>
              <div class="mb-3">
                <label for="c-msg" class="form-label">Message *</label>
                <textarea id="c-msg" v-model="form.message" rows="5" class="form-control" :class="{ 'is-invalid': errors.message }" />
                <div v-if="errors.message" class="invalid-feedback">{{ errors.message[0] }}</div>
              </div>
              <div class="hp" aria-hidden="true"><label for="c-website">Leave this empty</label><input id="c-website" v-model="form.website" tabindex="-1" autocomplete="off"></div>
              <div class="form-check mb-3">
                <input id="c-consent" v-model="form.consent" type="checkbox" class="form-check-input" :class="{ 'is-invalid': errors.consent }">
                <label for="c-consent" class="form-check-label small">I agree that {{ site.name }} may store my details to reply, as described in the <NuxtLink to="/privacy">privacy policy</NuxtLink>. *</label>
                <div v-if="errors.consent" class="invalid-feedback">{{ errors.consent[0] }}</div>
              </div>
              <button type="submit" class="btn btn-primary btn-block-mobile" :disabled="state === 'sending'">{{ state === 'sending' ? 'Sending…' : 'Send message' }}</button>
            </form>
          </div></div>
        </div>
      </div>
    </div></section>

    <section v-if="s?.mapQuery">
      <iframe :title="`${site.name} office on Google Maps`" loading="lazy" referrerpolicy="no-referrer-when-downgrade" class="w-100 d-block border-0" height="380"
        :src="`https://maps.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&t=m&z=15&output=embed`" />
    </section>
  </div>
</template>

<style scoped>
.stat { display: flex; flex-direction: column; gap: 2px; }
</style>
