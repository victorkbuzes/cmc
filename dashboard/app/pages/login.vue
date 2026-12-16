<script setup lang="ts">
const route = useRoute()
const { data: methods } = await useFetch('/api/auth/methods')
const { fetch } = useUserSession()
const username = ref('')
const password = ref('')
const busy = ref(false)
const err = ref(
  route.query.error === 'not-allowed' ? 'That Google account is not on the staff list. Ask an administrator to add your email.'
  : route.query.error === 'google' ? 'Google sign-in did not complete. Please try again.' : '',
)
async function login() {
  err.value = ''
  if (!username.value.trim() || !password.value) { err.value = 'Enter your username and password'; return }
  busy.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { username: username.value, password: password.value } })
    await fetch()
    await navigateTo('/')
  }
  catch (e: any) { err.value = e?.data?.statusMessage || e?.statusMessage || 'Could not log in' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="center">
    <div class="card box">
      <h1>Websites dashboard</h1>
      <p class="muted">Staff only. Log in to edit the websites, publish changes and read form entries.</p>
      <div v-if="err" class="notice err" role="alert">{{ err }}</div>
      <p v-if="methods?.devLogin" class="notice warn">Running on your computer: username <strong>admin</strong>, password <strong>admin</strong>.</p>
      <a v-if="methods?.google" href="/auth/google" class="btn primary wide">Sign in with Google</a>
      <p v-if="methods?.google && methods?.password" class="or muted">or</p>
      <form v-if="methods?.password" @submit.prevent="login">
        <div class="field"><label for="n">Username</label><input id="n" v-model="username" autocomplete="username" autocapitalize="none"></div>
        <div class="field"><label for="p">Password</label><input id="p" v-model="password" type="password" autocomplete="current-password"></div>
        <button class="btn primary wide" :disabled="busy">{{ busy ? 'Logging in…' : 'Log in' }}</button>
      </form>
      <p v-if="methods && !methods.google && !methods.password" class="notice warn">
        No login is set up yet. Set NUXT_DASHBOARD_PASSWORD, or the Google sign-in settings, in the dashboard's .env file.
      </p>
    </div>
  </main>
</template>

<style scoped>
.center { min-height: 100vh; display: grid; place-items: center; padding: 16px; }
.box { width: min(420px, 100%); }
h1 { font-size: 1.4rem; }
.wide { width: 100%; }
.or { text-align: center; margin: 12px 0; }
</style>
