<script setup lang="ts">
const { user, loggedIn, clear } = useUserSession()
const route = useRoute()
async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  await navigateTo('/login')
}
</script>

<template>
  <div>
    <header v-if="loggedIn && route.path !== '/login'" class="top">
      <div class="wrap bar">
        <NuxtLink to="/" class="brand">Websites dashboard</NuxtLink>
        <nav>
          <NuxtLink to="/">Websites</NuxtLink>
          <NuxtLink to="/inbox">Inbox</NuxtLink>
        </nav>
        <span class="who">{{ user?.name }} · <span class="pill">{{ user?.role }}</span></span>
        <button class="btn" @click="logout">Log out</button>
      </div>
    </header>
    <NuxtPage />
  </div>
</template>

<style scoped>
.top { background: #fff; border-bottom: 1px solid var(--line); }
.bar { display: flex; align-items: center; gap: 22px; padding: 12px 0; flex-wrap: wrap; }
.brand { font-weight: 600; text-decoration: none; color: var(--ink); }
nav { display: flex; gap: 18px; }
nav a { text-decoration: none; color: var(--muted); font-weight: 500; }
nav a.router-link-exact-active { color: var(--ink); }
.who { margin-left: auto; color: var(--muted); font-size: .9rem; }
</style>
