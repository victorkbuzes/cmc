<script setup lang="ts">
// Page block: the contact form (messages go to the dashboard inbox), with the office details beside it
// and an optional map underneath. Address, phone and email come from Settings.
const props = withDefaults(defineProps<{ label?: string, heading?: string, text?: string, details?: boolean, map?: boolean, anchor?: string }>(), { details: true, map: true })
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading (optional)' },
    text: { label: 'Intro text (optional)', input: 'textarea' },
    details: { label: 'Show office address, phone and email beside the form' },
    map: { label: 'Show the map under the form' },
    anchor: { label: 'Link name (optional)' },
  },
})

const { data: s } = await useSettings()
const { site } = useAppConfig()
const topics = site.contactTopics?.length ? site.contactTopics : ['General question', 'Partnership', 'Media', 'Other']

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
  <div :id="anchor || undefined" class="block">
    <section class="section"><div class="container">
      <div v-if="label || heading || text" class="section-header">
        <span v-if="label" class="eyebrow">{{ label }}</span>
        <h2 v-if="heading">{{ heading }}</h2>
        <p v-if="text" class="lead">{{ text }}</p>
      </div>
      <div class="row g-4 g-lg-5 align-items-start">
        <div v-if="s && details" class="col-lg-5 d-grid gap-3">
          <div class="stat"><span>Head office</span><strong class="fs-6">{{ s.address }}</strong><span>{{ s.postalAddress }}</span></div>
          <div class="stat"><span>Phone</span><strong class="fs-6"><a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a></strong><span>{{ s.officeHours }}</span></div>
          <div class="stat"><span>Email</span><strong class="fs-6"><a :href="`mailto:${s.email}`">{{ s.email }}</a></strong><span>Enquiries and partnerships</span></div>
        </div>

        <div :class="details ? 'col-lg-7' : 'col-lg-8 mx-auto'">
          <div class="form-card">
            <div v-if="state === 'done'" class="alert alert-success mb-0" role="status"><strong>Message sent.</strong> We usually reply within two working days.</div>
            <form v-else novalidate @submit.prevent="submit">
              <div v-if="state === 'error'" class="alert alert-danger" role="alert">We couldn't send your message. Please try again or email {{ s?.email }}.</div>
              <div class="mb-4">
                <label for="c-name" class="form-label">Full name *</label>
                <input id="c-name" v-model="form.fullName" class="form-control" :class="{ 'is-invalid': errors.fullName }" autocomplete="name">
                <div v-if="errors.fullName" class="invalid-feedback">{{ errors.fullName[0] }}</div>
              </div>
              <div class="row g-3 mb-4">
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
              <div class="mb-4">
                <label for="c-topic" class="form-label">Topic *</label>
                <select id="c-topic" v-model="form.topic" class="form-select" :class="{ 'is-invalid': errors.topic }"><option value="" disabled>Choose a topic</option><option v-for="t in topics" :key="t" :value="t">{{ t }}</option></select>
                <div v-if="errors.topic" class="invalid-feedback">{{ errors.topic[0] }}</div>
              </div>
              <div class="mb-4">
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
              <button type="submit" class="btn btn-primary btn-lg w-100" :disabled="state === 'sending'">{{ state === 'sending' ? 'Sending…' : 'Send message' }}</button>
            </form>
          </div>
        </div>
      </div>
    </div></section>

    <section v-if="map && s?.mapQuery">
      <iframe :title="`${site.name} office on Google Maps`" loading="lazy" referrerpolicy="no-referrer-when-downgrade" class="w-100 d-block border-0" height="380"
        :src="`https://maps.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&t=m&z=15&output=embed`" />
    </section>
  </div>
</template>

<style scoped>
.stat { display: flex; flex-direction: column; gap: 2px; }
</style>
