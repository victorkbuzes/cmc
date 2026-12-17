<script setup lang="ts">
const { data: s } = await useSettings()
useSeoMeta({
  title: 'How to join',
  description: 'Form or join a Joyful Women table banking group of 15–20 women. Register your interest and a field officer in your county will contact you.',
})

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

const steps = [
  { t: 'Gather 15–20 women', d: 'Trustworthy women in your neighbourhood, church or community, committed to saving every month.' },
  { t: 'Register your interest', d: 'Fill in the form below or call our office. We pass your details to the coordinator in your county.' },
  { t: 'Training', d: 'A Joyful Women field officer visits your group to train you on table banking rules, leadership and bookkeeping.' },
  { t: 'Launch your table', d: 'Adopt the Joyful Women constitution, elect officials and start saving, lending and earning dividends.' },
]
const faqs = [
  { q: 'How many members are needed to start a group?', a: 'A standard Joyful Women table banking group has 15 to 20 women living in the same area. This size keeps trust high and meetings manageable.' },
  { q: 'Can an existing chama join?', a: 'Yes. Existing self-help groups and chamas can affiliate with Joyful Women to adopt the table banking model, get training and take part in programmes such as clean cooking and kitchen gardens.' },
  { q: 'How are loans given out?', a: 'At each monthly meeting, members place their savings, repayments and interest on the table. The money is lent out immediately as short- or long-term loans, based on the priorities the group agrees.' },
  { q: 'Does it cost anything to join?', a: 'Registering your interest is free. Your group agrees its own savings and contribution amounts in its constitution.' },
]
</script>

<template>
  <div>
    <section class="page-hero"><div class="container">
      <span class="eyebrow">Start your journey</span>
      <h1>How to join Joyful Women</h1>
      <p class="lead">Whether you are forming a new table or bringing an existing chama, joining is simple.</p>
    </div></section>

    <section class="section"><div class="container">
      <ol class="list-unstyled row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3 mb-0">
        <li v-for="(st, i) in steps" :key="st.t" class="col"><div class="stat"><strong>{{ i + 1 }}</strong><h3 class="my-1">{{ st.t }}</h3><span>{{ st.d }}</span></div></li>
      </ol>
    </div></section>

    <section id="register" class="section bg-alt"><div class="container">
      <div class="row g-4 g-lg-5 align-items-start">
        <div class="col-lg-5">
          <span class="eyebrow">Expression of interest</span>
          <h2>Register your interest</h2>
          <p>A Joyful Women representative from your county will call you to guide your group.</p>
          <p v-if="s">Prefer to talk? Call <a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a>, {{ s.officeHours }}.</p>
        </div>

        <div class="col-lg-7">
          <div class="card"><div class="card-body p-4">
            <div v-if="state === 'done'" class="alert alert-success mb-0" role="status">
              <strong>Thank you, {{ form.fullName.split(' ')[0] }}.</strong> We have received your details and will call you on {{ form.phone }}.
            </div>
            <form v-else novalidate @submit.prevent="submit">
              <div v-if="state === 'error'" class="alert alert-danger" role="alert">{{ errorMsg }}</div>
              <div class="mb-3">
                <label for="fullName" class="form-label">Full name *</label>
                <input id="fullName" v-model="form.fullName" class="form-control" :class="{ 'is-invalid': errors.fullName }" autocomplete="name" required>
                <div v-if="errors.fullName" class="invalid-feedback">{{ errors.fullName[0] }}</div>
              </div>
              <div class="row g-3 mb-3">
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
              <div class="row g-3 mb-3">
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
              <div class="mb-3">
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
              <div class="mb-3"><label for="message" class="form-label">Anything else?</label><textarea id="message" v-model="form.message" rows="3" class="form-control" /></div>
              <div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" v-model="form.website" tabindex="-1" autocomplete="off"></div>
              <div class="form-check mb-3">
                <input id="consent" v-model="form.consent" type="checkbox" class="form-check-input" :class="{ 'is-invalid': errors.consent }">
                <label for="consent" class="form-check-label small">I agree that Joyful Women may contact me about joining, and store my details as described in the <NuxtLink to="/privacy">privacy policy</NuxtLink>. *</label>
                <div v-if="errors.consent" class="invalid-feedback">{{ errors.consent[0] }}</div>
              </div>
              <button type="submit" class="btn btn-primary btn-block-mobile" :disabled="state === 'sending'">{{ state === 'sending' ? 'Sending…' : 'Send my details' }}</button>
            </form>
          </div></div>
        </div>
      </div>
    </div></section>

    <section class="section"><div class="container" style="max-width: 820px">
      <h2 class="mb-4">Common questions</h2>
      <BsAccordion :items="faqs.map(f => ({ question: f.q, answer: f.a }))" />
    </div></section>
  </div>
</template>
