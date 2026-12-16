<script setup lang="ts">
definePageMeta({ layout: false })
useSeoMeta({ title: 'Inbox login', robots: 'noindex, nofollow' })
const name = ref('')
const password = ref('')
const err = ref('')
const busy = ref(false)
const { fetch } = useUserSession()
const { site } = useAppConfig()
async function login() {
  err.value = ''
  if (!name.value.trim() || !password.value) { err.value = 'Enter your name and the password'; return }
  busy.value = true
  try {
    await $fetch('/api/inbox/login', { method: 'POST', body: { name: name.value, password: password.value } })
    await fetch()
    await navigateTo('/inbox')
  }
  catch (e: any) { err.value = e?.statusMessage || e?.data?.statusMessage || 'Could not log in' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="wrap">
    <form class="box" @submit.prevent="login">
      <img :src="site.logo" :alt="site.name" width="140" height="56">
      <h1>Website inbox</h1>
      <p>Form entries sent through the {{ site.name }} website.</p>
      <div v-if="err" class="notice err" role="alert">{{ err }}</div>
      <div class="field"><label for="n">Your name</label><input id="n" v-model="name" autocomplete="name"></div>
      <div class="field"><label for="p">Password</label><input id="p" v-model="password" type="password" autocomplete="current-password"></div>
      <button class="btn btn-primary" :disabled="busy">{{ busy ? 'Logging in…' : 'Log in' }}</button>
    </form>
  </main>
</template>

<style scoped>
.wrap { min-height: 100vh; display: grid; place-items: center; background: var(--bg-alt); padding: 16px; }
.box { background: #fff; border: 1px solid var(--line); border-radius: var(--radius); padding: 28px; width: min(400px, 100%); }
.box img { height: 48px; width: auto; margin-bottom: 12px; }
h1 { font-size: 1.4rem; }
.btn { width: 100%; justify-content: center; }
</style>
