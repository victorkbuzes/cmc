<script setup lang="ts">
definePageMeta({ layout: false, middleware: 'inbox-auth' })
useSeoMeta({ title: 'Inbox', robots: 'noindex, nofollow' })
const { user, clear } = useUserSession()

type Item = { _id: string, site: string, type: 'join' | 'contact', status: string, fullName: string, phone?: string, email?: string, county?: string, subCounty?: string, interest?: string, groupName?: string, memberCount?: string, topic?: string, message?: string, createdAt: string, notes?: { text: string, by: string, at: string }[] }
const type = ref<'join' | 'contact' | ''>('join')
const status = ref('new')
const county = ref('')
const site = ref('')
const { site: siteInfo } = useAppConfig()
const { data, refresh, pending, error } = await useFetch<{ items: Item[], sites: string[], counts: Record<string, number> }>('/api/inbox/submissions', {
  query: { type, status, county, site }, server: false,
})
const open = ref<Item | null>(null)
const note = ref('')

async function update(item: Item, body: { status?: string, note?: string }) {
  const updated = await $fetch<Item>(`/api/inbox/submissions/${item._id}`, { method: 'PATCH', body })
  Object.assign(item, updated)
  note.value = ''
  if (body.status) refresh()
}
async function logout() { await $fetch('/api/inbox/logout', { method: 'POST' }); await clear(); navigateTo('/inbox/login') }
const fmt = (d: string) => new Date(d).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const label = (i: Item) => i.type === 'join' ? INTEREST_LABELS[i.interest || ''] : i.topic
</script>

<template>
  <div class="inbox">
    <header class="bar">
      <img :src="siteInfo.logo" :alt="siteInfo.name" height="40">
      <strong>{{ siteInfo.name }} inbox</strong>
      <span class="who">{{ user?.name }}</span>
      <a class="btn btn-ghost sm" :href="`/api/inbox/export${site === 'all' ? '?site=all' : ''}`">Download join requests (CSV)</a>
      <button class="btn btn-ghost sm" @click="logout">Log out</button>
    </header>

    <div class="filters">
      <div class="tabs" role="tablist">
        <button v-for="t in [['join', 'Join requests'], ['contact', 'Messages'], ['', 'All']]" :key="t[0]" role="tab" :aria-selected="type === t[0]" :class="{ on: type === t[0] }" @click="type = t[0] as any">{{ t[1] }}</button>
      </div>
      <select v-model="status" aria-label="Status">
        <option value="">Any status</option>
        <option v-for="st in STATUSES" :key="st" :value="st">{{ st }} ({{ data?.counts?.[st] || 0 }})</option>
      </select>
      <select v-model="site" aria-label="Website"><option value="">This website</option><option value="all">All websites</option></select>
      <select v-model="county" aria-label="County"><option value="">All counties</option><option v-for="c in COUNTIES" :key="c">{{ c }}</option></select>
    </div>

    <p v-if="error" class="notice err">Couldn't load the inbox: {{ error.statusMessage || error.message }}</p>
    <p v-else-if="pending" class="muted">Loading…</p>
    <p v-else-if="!data?.items.length" class="muted">Nothing here. New submissions appear as soon as someone sends the form.</p>

    <div class="layout">
      <ul class="list">
        <li v-for="i in data?.items" :key="i._id" :class="{ sel: open?._id === i._id }" @click="open = i">
          <div class="l1"><strong>{{ i.fullName }}</strong><span :class="['st', i.status]">{{ i.status }}</span></div>
          <div class="l2">{{ i.county || i.email }} · {{ label(i) }}<template v-if="site === 'all'"> · {{ i.site }}</template></div>
          <div class="l3">{{ fmt(i.createdAt) }}</div>
        </li>
      </ul>

      <section v-if="open" class="detail">
        <h2>{{ open.fullName }}</h2>
        <dl>
          <template v-if="open.phone"><dt>Phone</dt><dd><a :href="`tel:${open.phone}`">{{ open.phone }}</a> · <a :href="`https://wa.me/${open.phone.replace('+', '')}`" target="_blank" rel="noopener">WhatsApp</a></dd></template>
          <template v-if="open.email"><dt>Email</dt><dd><a :href="`mailto:${open.email}`">{{ open.email }}</a></dd></template>
          <template v-if="open.county"><dt>Location</dt><dd>{{ open.subCounty }}, {{ open.county }}</dd></template>
          <dt>{{ open.type === 'join' ? 'Wants to' : 'Topic' }}</dt><dd>{{ label(open) }}</dd>
          <template v-if="open.groupName"><dt>Group</dt><dd>{{ open.groupName }} ({{ open.memberCount }} members)</dd></template>
          <template v-if="open.message"><dt>Message</dt><dd class="msg">{{ open.message }}</dd></template>
          <dt>Received</dt><dd>{{ fmt(open.createdAt) }}</dd>
        </dl>
        <div class="field"><label for="status">Status</label>
          <select id="status" :value="open.status" @change="update(open!, { status: ($event.target as HTMLSelectElement).value })">
            <option v-for="st in STATUSES" :key="st" :value="st">{{ st }}</option>
          </select></div>
        <h3>Notes</h3>
        <ul class="notes"><li v-for="(n, k) in open.notes" :key="k"><strong>{{ n.by }}</strong> · {{ fmt(n.at) }}<br>{{ n.text }}</li></ul>
        <form class="field" @submit.prevent="note.trim() && update(open!, { note })">
          <textarea v-model="note" rows="2" placeholder="Called her, passed to Nakuru coordinator" aria-label="Add a note" />
          <button class="btn btn-primary sm" style="margin-top:8px">Add note</button>
        </form>
      </section>
    </div>
  </div>
</template>

<style scoped>
.inbox { max-width: 1200px; margin: 0 auto; padding: 0 16px 40px; }
.bar { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--line); flex-wrap: wrap; }
.bar img { height: 40px; width: auto; }
.who { margin-left: auto; color: var(--muted); }
.sm { padding: .45rem .9rem; font-size: .88rem; width: auto; }
.filters { display: flex; gap: 12px; align-items: center; margin: 16px 0; flex-wrap: wrap; }
.filters select { font: inherit; padding: .45rem .6rem; border-radius: 8px; border: 1px solid #cfc8c1; }
.tabs { display: flex; gap: 4px; background: var(--bg-alt); padding: 4px; border-radius: 10px; }
.tabs button { border: 0; background: none; padding: .45rem .9rem; border-radius: 8px; font: inherit; cursor: pointer; }
.tabs button.on { background: #fff; box-shadow: 0 0 0 1px var(--line); font-weight: 600; }
.layout { display: grid; grid-template-columns: 380px minmax(0, 1fr); gap: 20px; }
.list { list-style: none; margin: 0; padding: 0; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; align-self: start; }
.list li { padding: 12px 14px; border-bottom: 1px solid var(--line); cursor: pointer; }
.list li:last-child { border-bottom: 0; }
.list li.sel, .list li:hover { background: var(--brand-soft); }
.l1 { display: flex; justify-content: space-between; gap: 8px; }
.l2 { font-size: .88rem; color: var(--muted); }
.l3 { font-size: .8rem; color: var(--muted); }
.st { font-size: .75rem; padding: .1rem .5rem; border-radius: 999px; background: #eee; text-transform: capitalize; }
.st.new { background: #fde8dd; color: #8a3410; } .st.contacted { background: #fff4c2; color: #5c4400; }
.st.registered { background: var(--green-soft); color: #1d5420; }
.detail { border: 1px solid var(--line); border-radius: 12px; padding: 20px; align-self: start; }
dl { display: grid; grid-template-columns: 110px 1fr; gap: 8px 12px; }
dt { color: var(--muted); } dd { margin: 0; } .msg { white-space: pre-wrap; }
.notes { list-style: none; padding: 0; display: grid; gap: 10px; font-size: .9rem; }
.notes li { background: var(--bg-alt); padding: 10px 12px; border-radius: 8px; }
.muted { color: var(--muted); }
@media (max-width: 800px) { .layout { grid-template-columns: 1fr; } }
</style>
