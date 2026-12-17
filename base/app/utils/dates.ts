// "2025-08-26" → "26 August 2025"; empty or invalid dates show nothing.
export function fmtDate(d?: string) {
  const t = d ? new Date(d) : null
  return t && !Number.isNaN(t.getTime()) ? t.toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
}
// Date and place on one line, skipping whichever is missing
export function datePlace(n: { date?: string, place?: string }) {
  return [fmtDate(n.date), n.place].filter(Boolean).join(' · ')
}
