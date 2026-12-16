import { fileURLToPath } from 'node:url'

const sharedUtils = fileURLToPath(new URL('./shared/utils', import.meta.url))

// Core layer: database model, form validation and rate limiting,
// shared by the public websites (base/) and the staff dashboard (dashboard/).
export default defineNuxtConfig({
  // Make the shared form helpers (COUNTIES, joinSchema, ...) available everywhere
  imports: { dirs: [sharedUtils] },
  nitro: { imports: { dirs: [sharedUtils] } },
  runtimeConfig: {
    mongodbUri: '', // NUXT_MONGODB_URI: one database for every site
  },
})
