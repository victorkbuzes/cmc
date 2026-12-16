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
      <ol class="steps grid grid-4">
        <li v-for="(st, i) in steps" :key="st.t" class="stat"><strong>{{ i + 1 }}</strong><h3>{{ st.t }}</h3><span>{{ st.d }}</span></li>
      </ol>
    </div></section>

    <section class="section alt" id="register"><div class="container two">
      <div>
        <span class="eyebrow">Expression of interest</span>
        <h2>Register your interest</h2>
        <p>A Joyful Women representative from your county will call you to guide your group.</p>
        <p v-if="s">Prefer to talk? Call <a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a>, {{ s.officeHours }}.</p>
      </div>

      <div class="formbox">
        <div v-if="state === 'done'" class="notice ok" role="status">
          <strong>Thank you, {{ form.fullName.split(' ')[0] }}.</strong> We have received your details and will call you on {{ form.phone }}.
        </div>
        <form v-else novalidate @submit.prevent="submit">
          <div v-if="state === 'error'" class="notice err" role="alert">{{ errorMsg }}</div>
          <div class="field"><label for="fullName">Full name *</label><input id="fullName" v-model="form.fullName" autocomplete="name" required><span v-if="errors.fullName" class="error">{{ errors.fullName[0] }}</span></div>
          <div class="row">
            <div class="field"><label for="phone">Phone number *</label><input id="phone" v-model="form.phone" type="tel" inputmode="tel" placeholder="0712 345 678" autocomplete="tel" required><span v-if="errors.phone" class="error">{{ errors.phone[0] }}</span></div>
            <div class="field"><label for="email">Email (optional)</label><input id="email" v-model="form.email" type="email" autocomplete="email"><span v-if="errors.email" class="error">{{ errors.email[0] }}</span></div>
          </div>
          <div class="row">
            <div class="field"><label for="county">County *</label>
              <select id="county" v-model="form.county" required><option value="" disabled>Choose your county</option><option v-for="c in COUNTIES" :key="c">{{ c }}</option></select>
              <span v-if="errors.county" class="error">{{ errors.county[0] }}</span></div>
            <div class="field"><label for="subCounty">Sub-county or constituency *</label><input id="subCounty" v-model="form.subCounty" required><span v-if="errors.subCounty" class="error">{{ errors.subCounty[0] }}</span></div>
          </div>
          <div class="field"><label for="interest">I want to *</label>
            <select id="interest" v-model="form.interest"><option v-for="(l, k) in INTEREST_LABELS" :key="k" :value="k">{{ l }}</option></select></div>
          <div v-if="form.interest !== 'join-group'" class="row">
            <div class="field"><label for="groupName">Group or chama name</label><input id="groupName" v-model="form.groupName"></div>
            <div class="field"><label for="memberCount">Number of members</label>
              <select id="memberCount" v-model="form.memberCount"><option value="15-20">15–20 (recommended)</option><option value="10-14">10–14</option><option value="21-30">21–30</option><option value="30+">More than 30</option></select></div>
          </div>
          <div class="field"><label for="message">Anything else?</label><textarea id="message" v-model="form.message" rows="3" /></div>
          <div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" v-model="form.website" tabindex="-1" autocomplete="off"></div>
          <label class="check"><input v-model="form.consent" type="checkbox"><span>I agree that Joyful Women may contact me about joining, and store my details as described in the <NuxtLink to="/privacy">privacy policy</NuxtLink>. *</span></label>
          <span v-if="errors.consent" class="error" style="display:block;margin:-8px 0 12px">{{ errors.consent[0] }}</span>
          <button class="btn btn-primary" :disabled="state === 'sending'">{{ state === 'sending' ? 'Sending…' : 'Send my details' }}</button>
        </form>
      </div>
    </div></section>

    <section class="section"><div class="container prose">
      <h2>Common questions</h2>
      <details v-for="f in faqs" :key="f.q"><summary>{{ f.q }}</summary><p>{{ f.a }}</p></details>
    </div></section>
  </div>
</template>

<style scoped>
.steps { list-style: none; padding: 0; margin: 0; }
.steps strong { font-size: 1.6rem; }
.steps h3 { margin: .3rem 0; }
.two { display: grid; grid-template-columns: 1fr 1.3fr; gap: 40px; align-items: start; }
.formbox { background: #fff; border: 1px solid var(--line); border-radius: var(--radius); padding: clamp(18px, 3vw, 28px); }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.error { color: #b3261e; font-size: .85rem; }
details { border-bottom: 1px solid var(--line); padding: 14px 0; }
summary { font-weight: 600; cursor: pointer; }
details p { margin: 10px 0 0; color: var(--muted); }
@media (max-width: 800px) { .two, .row { grid-template-columns: 1fr; gap: 0 14px; } }
</style>
