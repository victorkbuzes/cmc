// Site-wide settings from content/settings.yml (edited in Studio → "settings").
export function useSettings() {
  return useAsyncData('settings', () => queryCollection('settings').first())
}

// Absolute URL helper for social previews (WhatsApp/Facebook need full URLs).
// Call useAbsoluteUrl() at the top of <script setup>; use the returned function anywhere.
export function useAbsoluteUrl() {
  const base = useRuntimeConfig().public.siteUrl.replace(/\/$/, '')
  return (path?: string) => {
    if (!path) return undefined
    return /^https?:\/\//.test(path) ? path : base + path
  }
}

export function youtubeThumb(id: string) {
  // hqdefault exists for every video; maxresdefault does not (shows a grey placeholder).
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`
}
