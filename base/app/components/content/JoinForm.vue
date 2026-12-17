<script setup lang="ts">
// Page block: the "register your interest" join form (entries go to the dashboard inbox).
const props = withDefaults(defineProps<{ label?: string, heading?: string, text?: string, showPhone?: boolean, anchor?: string }>(), { showPhone: true, anchor: 'register' })
defineStudioMeta<typeof props>({
  props: {
    label: { label: 'Small green label (optional)' },
    heading: { label: 'Heading' },
    text: { label: 'Text beside the form', input: 'textarea' },
    showPhone: { label: 'Show "Prefer to talk? Call …" with the office phone' },
    anchor: { label: 'Link name', description: 'Default register → /how-to-join#register' },
  },
})

const { data: s } = await useSettings()

const form = reactive({ fullName: '', phone: '', email: '', county: '', subCounty: '', interest: 'new-group', groupName: '', memberCount: '15-20', message: '', consent: false, website: '' })
const errors = ref<Record<string, string[] | undefined>>({})
const state = ref<'idle' | 'sending' | 'done' | 'error'>('idle')
const errorMsg = ref('')

async function submit() {
  const check = joinSchema.safeParse(form)
  errors.value = check.success ? {} : check.error.flatten().fieldErrors
  if (!check.success) return
  state.value = 'sending'
  try {
    await $fetch('/api/join', { method: 'POST', body: form })
    state.value = 'done'
  }
  catch (e: any) {
    state.value = 'error'
    errors.value = e?.data?.data || {}
    errorMsg.value = e?.statusCode === 429 ? 'Too many attempts. Please wait a few minutes.' : `We couldn't send your form. Please try again or call ${s.value?.phone}.`
  }
}

</script>

<template>
    <section :id="anchor || undefined" class="block section bg-alt"><div class="container">
      <div class="row g-4 g-lg-5 align-items-start">
        <div class="col-lg-5">
          <span v-if="label" class="eyebrow">{{ label }}</span>
          <h2 v-if="heading">{{ heading }}</h2>
          <p v-if="text">{{ text }}</p>
          <p v-if="s && showPhone">Prefer to talk? Call <a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a>, {{ s.officeHours }}.</p>
        </div>

        <div class="col-lg-7">
          <div class="form-card">
            <div v-if="state === 'done'" class="alert alert-success mb-0" role="status">
              <strong>Thank you, {{ form.fullName.split(' ')[0] }}.</strong> We have received your details and will call you on {{ form.phone }}.
            </div>
            <form v-else novalidate @submit.prevent="submit">
              <div v-if="state === 'error'" class="alert alert-danger" role="alert">{{ errorMsg }}</div>
              <div class="mb-4">
                <label for="fullName" class="form-label">Full name *</label>
                <input id="fullName" v-model="form.fullName" class="form-control" :class="{ 'is-invalid': errors.fullName }" autocomplete="name" required>
                <div v-if="errors.fullName" class="invalid-feedback">{{ errors.fullName[0] }}</div>
              </div>
              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <label for="phone" class="form-label">Phone number *</label>
                  <input id="phone" v-model="form.phone" type="tel" inputmode="tel" class="form-control" :class="{ 'is-invalid': errors.phone }" placeholder="0712 345 678" autocomplete="tel" required>
                  <div v-if="errors.phone" class="invalid-feedback">{{ errors.phone[0] }}</div>
                </div>
                <div class="col-md-6">
                  <label for="email" class="form-label">Email (optional)</label>
                  <input id="email" v-model="form.email" type="email" class="form-control" :class="{ 'is-invalid': errors.email }" autocomplete="email">
                  <div v-if="errors.email" class="invalid-feedback">{{ errors.email[0] }}</div>
                </div>
              </div>
              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <label for="county" class="form-label">County *</label>
                  <select id="county" v-model="form.county" class="form-select" :class="{ 'is-invalid': errors.county }" required><option value="" disabled>Choose your county</option><option v-for="c in COUNTIES" :key="c">{{ c }}</option></select>
                  <div v-if="errors.county" class="invalid-feedback">{{ errors.county[0] }}</div>
                </div>
                <div class="col-md-6">
                  <label for="subCounty" class="form-label">Sub-county or constituency *</label>
                  <input id="subCounty" v-model="form.subCounty" class="form-control" :class="{ 'is-invalid': errors.subCounty }" required>
                  <div v-if="errors.subCounty" class="invalid-feedback">{{ errors.subCounty[0] }}</div>
                </div>
              </div>
              <div class="mb-4">
                <label for="interest" class="form-label">I want to *</label>
                <select id="interest" v-model="form.interest" class="form-select"><option v-for="(l, k) in INTEREST_LABELS" :key="k" :value="k">{{ l }}</option></select>
              </div>
              <div v-if="form.interest !== 'join-group'" class="row g-3 mb-3">
                <div class="col-md-6"><label for="groupName" class="form-label">Group or chama name</label><input id="groupName" v-model="form.groupName" class="form-control"></div>
                <div class="col-md-6">
                  <label for="memberCount" class="form-label">Number of members</label>
                  <select id="memberCount" v-model="form.memberCount" class="form-select"><option value="15-20">15–20 (recommended)</option><option value="10-14">10–14</option><option value="21-30">21–30</option><option value="30+">More than 30</option></select>
                </div>
              </div>
              <div class="mb-4"><label for="message" class="form-label">Anything else?</label><textarea id="message" v-model="form.message" rows="3" class="form-control" /></div>
              <div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" v-model="form.website" tabindex="-1" autocomplete="off"></div>
              <div class="form-check mb-3">
                <input id="consent" v-model="form.consent" type="checkbox" class="form-check-input" :class="{ 'is-invalid': errors.consent }">
                <label for="consent" class="form-check-label small">I agree that Joyful Women may contact me about joining, and store my details as described in the <NuxtLink to="/privacy">privacy policy</NuxtLink>. *</label>
                <div v-if="errors.consent" class="invalid-feedback">{{ errors.consent[0] }}</div>
              </div>
              <button type="submit" class="btn btn-primary btn-lg w-100" :disabled="state === 'sending'">{{ state === 'sending' ? 'Sending…' : 'Send my details' }}</button>
            </form>
          </div>
        </div>
      </div>
    </div></section>
</template>
