// Page blocks describe their editor fields with defineStudioMeta(). The editor strips that call
// when it is switched on; on the live sites (editor off) this makes it a harmless no-op.
const g = globalThis as { defineStudioMeta?: (meta: unknown) => void }
if (typeof g.defineStudioMeta !== 'function') g.defineStudioMeta = () => {}
export default defineNuxtPlugin(() => {})
