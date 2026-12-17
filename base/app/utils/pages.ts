// A page's real heading: the first "# Heading" written in it, otherwise its title.
// (The editor names new pages "<name> file" until staff type their own heading.)
type Body = { value?: unknown[] } | undefined
const textOf = (x: unknown): string => typeof x === 'string' ? x : Array.isArray(x) ? x.slice(2).map(textOf).join('') : ''

export function firstHeadingOf(body: unknown): string {
  const n = (body as Body)?.value?.[0]
  return Array.isArray(n) && n[0] === 'h1' ? textOf(n).trim() : ''
}

export function pageHeading(p: { title?: string, body?: unknown }): string {
  const h = firstHeadingOf(p.body)
  if (h) return h
  return (p.title || '').replace(/ file$/, '')
}
