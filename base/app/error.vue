<script setup lang="ts">
const props = defineProps<{ error: { statusCode: number, statusMessage?: string } }>()
useSeoMeta({ title: props.error.statusCode === 404 ? 'Page not found' : 'Something went wrong', robots: 'noindex' })
</script>

<template>
  <NuxtLayout>
    <section class="section"><div class="container prose">
      <h1>{{ error.statusCode === 404 ? 'Page not found' : 'Something went wrong' }}</h1>
      <p>{{ error.statusCode === 404 ? 'The page you were looking for has moved or no longer exists.' : 'Please try again in a moment.' }}</p>
      <p><NuxtLink to="/" class="btn btn-primary" @click.prevent="clearError({ redirect: '/' })">Back to the homepage</NuxtLink></p>
    </div></section>
  </NuxtLayout>
</template>
