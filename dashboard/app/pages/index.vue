<script setup lang="ts">
const { data, refresh, pending: loading } = await useFetch('/api/status')
const publishing = ref<string | null>(null)
const msg = ref<{ kind: 'ok' | 'err', text: string } | null>(null)
const isPublisher = computed(() => data.value?.user.role === 'publisher')

async function publish(site: { key: string, name: string }, count: number) {
  if (!confirm(`Publish ${count} change(s) on ${site.name} to its live website? Other websites are not affected.`)) return
  publishing.value = site.key
  msg.value = null
  try {
    const r = await $fetch<{ message: string }>('/api/publish', { method: 'POST', body: { site: site.key } })
    msg.value = { kind: 'ok', text: r.message }
    await refresh()
  }
  catch (e: any) { msg.value = { kind: 'err', text: e?.data?.statusMessage || 'Publishing failed' } }
  finally { publishing.value = null }
}
const fmt = (d: string) => new Date(d).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <main class="wrap page">
    <div class="title">
      <div>
        <h1>Websites</h1>
        <p class="muted">Each website is edited, checked and published on its own. The live websites cannot be edited.</p>
      </div>
      <button class="btn" :disabled="loading" @click="refresh()">{{ loading ? 'Refreshing…' : 'Refresh' }}</button>
    </div>

    <ol class="steps">
      <li><strong>1. Edit</strong><span>Click <em>Edit content</em> on a website and sign in to the editor.</span></li>
      <li><strong>2. Check</strong><span>Open <em>Preview staging</em> to see your changes.</span></li>
      <li><strong>3. Publish</strong><span>A publisher clicks <em>Publish to live</em> on that website only.</span></li>
    </ol>

    <div v-if="msg" :class="['notice', msg.kind]" role="status">{{ msg.text }}</div>
    <p v-if="data?.gitError" class="notice warn">{{ data.gitError }}. Set NUXT_GIT_TOKEN in the dashboard settings to see and publish changes.</p>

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

        <div v-if="data?.pending[s.key]" class="waiting">
          <template v-if="data.pending[s.key]!.count">
            <p class="small"><strong>{{ data.pending[s.key]!.count }} change(s) waiting to go live</strong></p>
            <ul class="commits">
              <li v-for="c in data.pending[s.key]!.commits.slice(0, 4)" :key="c.sha">
                <span>{{ c.message.replace(/^\[website\]\s*/, '') }}</span>
                <span class="muted small">{{ c.author }} · {{ fmt(c.date) }}</span>
              </li>
            </ul>
            <p v-if="data.pending[s.key]!.commits.length > 4" class="muted small">and {{ data.pending[s.key]!.commits.length - 4 }} more</p>
            <button v-if="isPublisher" class="btn primary" :disabled="!!publishing" @click="publish(s, data.pending[s.key]!.count)">
              {{ publishing === s.key ? 'Publishing…' : 'Publish to live' }}
            </button>
            <p v-else class="muted small">A publisher needs to publish these changes.</p>
          </template>
          <p v-else class="muted small">Live site is up to date.</p>
        </div>
      </article>
    </div>

    <p v-if="data?.inboxError" class="notice warn">Inbox: {{ data.inboxError }}.</p>
  </main>
</template>

<style scoped>
.page { padding: 28px 0 60px; }
.title { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.steps { list-style: none; padding: 0; margin: 18px 0 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
.steps li { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; font-size: .9rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; align-items: start; }
.site { border-top: 4px solid; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
h2 { font-size: 1.1rem; margin: 0; }
.small { font-size: .85rem; margin: 0; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
.new { background: #fde8dd; color: #8a3410; }
.waiting { border-top: 1px solid var(--line); padding-top: 12px; display: grid; gap: 8px; }
.commits { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
.commits li { display: flex; flex-direction: column; font-size: .9rem; }
</style>
