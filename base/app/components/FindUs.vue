<script setup lang="ts">
// Address, phone, email, hours (from Settings) and a map. Used by the homepage and the Contact Details block.
withDefaults(defineProps<{ label?: string, heading?: string, text?: string, map?: boolean, anchor?: string }>(), { map: true })
const { data: s } = await useSettings()
const { site } = useAppConfig()
</script>

<template>
  <section v-if="s" :id="anchor || undefined" class="block section">
    <div class="container">
      <div v-if="label || heading || text" class="section-header">
        <span v-if="label" class="eyebrow">{{ label }}</span>
        <h2 v-if="heading">{{ heading }}</h2>
        <p v-if="text" class="lead">{{ text }}</p>
      </div>
      <div class="row g-4 align-items-stretch">
        <div :class="map && s.mapQuery ? 'col-lg-5' : 'col-12'">
          <div class="form-card h-100 d-grid gap-3 align-content-start">
            <h3 class="h5 mb-0">{{ site.name }}</h3>
            <div><span class="eyebrow-sm">Physical address</span><p class="mb-0">{{ s.address }}<template v-if="s.postalAddress"><br>{{ s.postalAddress }}</template></p></div>
            <div><span class="eyebrow-sm">Telephone</span><p class="mb-0"><a :href="`tel:${s.phone.replace(/\s/g, '')}`">{{ s.phone }}</a><template v-if="s.officeHours"><br>{{ s.officeHours }}</template></p></div>
            <div><span class="eyebrow-sm">Email</span><p class="mb-0"><a :href="`mailto:${s.email}`">{{ s.email }}</a></p></div>
            <p class="mb-0 mt-2"><NuxtLink to="/contact" class="btn btn-primary">Contact us →</NuxtLink></p>
          </div>
        </div>
        <div v-if="map && s.mapQuery" class="col-lg-7">
          <iframe :title="`${site.name} on Google Maps`" loading="lazy" referrerpolicy="no-referrer-when-downgrade" class="w-100 h-100 border-0 rounded-brand map"
            :src="`https://maps.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&t=m&z=15&output=embed`" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.eyebrow-sm { display: block; font-size: .72rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--brand); margin-bottom: .2rem; }
.map { min-height: 340px; box-shadow: var(--shadow-lg); }
.form-card a { text-decoration: none; font-weight: 600; }
</style>
