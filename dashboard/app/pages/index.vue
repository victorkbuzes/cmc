<script setup lang="ts">
const { data, refresh, pending: loading } = await useFetch('/api/status')
const publishing = ref(false)
const msg = ref<{ kind: 'ok' | 'err', text: string } | null>(null)
const isPublisher = computed(() => data.value?.user.role === 'publisher')

async function publish() {
  if (!confirm(`Publish ${data.value?.pending?.count} change(s) to the live websites?`)) return
  publishing.value = true
  msg.value = null
  try {
    const r = await $fetch<{ message: string }>('/api/publish', { method: 'POST' })
    msg.value = { kind: 'ok', text: r.message }
    await refresh()
  }
  catch (e: any) { msg.value = { kind: 'err', text: e?.data?.statusMessage || 'Publishing failed' } }
  finally { publishing.value = false }
}
const changesFor = (key: string) => data.value?.pending?.bySite[key] || []
const fmt = (d: string) => new Date(d).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <main class="wrap page">
    <h1>Websites</h1>
    <p class="muted">Edit on the private staging copy, check it, then publish to the live websites. The live websites cannot be edited.</p>

    <ol class="steps">
      <li><strong>1. Edit</strong><span>Click <em>Edit content</em> and sign in to the editor.</span></li>
      <li><strong>2. Check</strong><span>Open <em>Preview staging</em> to see your changes.</span></li>
      <li><strong>3. Publish</strong><span>A publisher clicks <em>Publish to live</em> below.</span></li>
    </ol>

    <div v-if="msg" :class="['notice', msg.kind]" role="status">{{ msg.text }}</div>

    <div class="grid">
      <article v-for="s in data?.sites" :key="s.key" class="card site" :style="{ borderTopColor: s.color }">
        <div class="head">
          <h2>{{ s.name }}</h2>
          <span v-if="data?.inbox[s.key]" class="pill new">{{ data.inbox[s.key] }} new</span>
        </div>
        <p class="muted small">{{ s.liveUrl.replace(/^https?:\/\//, '') }}</p>
        <div class="actions">
          <a :href="s.editUrl" target="_blank" rel="noopener" class="btn primary">Edit content</a>
          <a :href="s.stagingUrl" target="_blank" rel="noopener" class="btn">Preview staging</a>
          <a :href="s.liveUrl" target="_blank" rel="noopener" class="btn">View live</a>
          <NuxtLink :to="`/inbox?site=${s.key}`" class="btn">Inbox</NuxtLink>
        </div>
        <p v-if="data?.pending" class="small changes">
          <template v-if="changesFor(s.key).length">{{ changesFor(s.key).length }} file(s) changed, waiting to go live</template>
          <template v-else>Live site is up to date</template>
        </p>
      </article>
    </div>

    <section class="card publish">
      <div class="head">
        <h2>Waiting to go live</h2>
        <button class="btn" :disabled="loading" @click="refresh()">Refresh</button>
      </div>
      <p v-if="data?.gitError" class="notice warn">{{ data.gitError }}. Set NUXT_GIT_TOKEN in the dashboard settings to see and publish changes.</p>
      <template v-else-if="data?.pending">
        <p v-if="!data.pending.count" class="muted">Nothing waiting. Everything on staging is already live.</p>
        <template v-else>
          <ul class="commits">
            <li v-for="c in data.pending.commits" :key="c.sha"><span>{{ c.message }}</span><span class="muted small">{{ c.author }} · {{ fmt(c.date) }}</span></li>
          </ul>
          <p v-if="data.pending.bySite.all" class="notice warn">Includes design or code changes that affect every website.</p>
          <button v-if="isPublisher" class="btn primary" :disabled="publishing" @click="publish">
            {{ publishing ? 'Publishing…' : `Publish ${data.pending.count} change(s) to live` }}
          </button>
          <p v-else class="muted">Only a publisher can put these changes live. Ask a publisher to review them on staging.</p>
        </template>
      </template>
    </section>

    <p v-if="data?.inboxError" class="notice warn">Inbox: {{ data.inboxError }}.</p>
  </main>
</template>

<style scoped>
.page { padding: 28px 0 60px; }
.steps { list-style: none; padding: 0; margin: 18px 0 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
.steps li { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; font-size: .9rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
.site { border-top: 4px solid; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
h2 { font-size: 1.1rem; margin: 0; }
.small { font-size: .85rem; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
.changes { margin: 0; color: var(--muted); }
.new { background: #fde8dd; color: #8a3410; }
.publish { margin-top: 20px; }
.commits { list-style: none; padding: 0; margin: 14px 0; display: grid; gap: 8px; }
.commits li { display: flex; justify-content: space-between; gap: 12px; border-bottom: 1px solid var(--line); padding-bottom: 8px; flex-wrap: wrap; }
</style>
