// The editor (nuxt-studio) wraps long text over several lines when it saves. If that text contains
// ": " (e.g. "a profound truth: women do not lack ability") the result is no longer valid YAML and the
// field turns into garbage. Before the site reads a file we put such wrapped text back on one line,
// in quotes. Only YAML areas are touched: page settings, block fields and .yml data files.

const KEY = /^(\s*)(- )?([A-Za-z_][\w-]*):(?: (.*))?$/
const STRUCTURAL = /^(- |[A-Za-z_][\w-]*:( |$)|["'|>[{#])/

const indentOf = (l: string) => l.length - l.trimStart().length

function repairLines(lines: string[]): string[] {
  const out: string[] = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!
    const m = line.match(KEY)
    if (!m) { out.push(line); continue }
    const [, sp = '', dash = '', key, rest = ''] = m
    const keyIndent = sp.length + dash.length
    const value = rest.trim()
    // the value starts on this line in quotes/block style, or is a nested structure: leave it
    if (value && /^["'|>[{&*!]/.test(value)) { out.push(line); continue }
    const cont: string[] = []
    let j = i + 1
    while (j < lines.length && lines[j]!.trim() && indentOf(lines[j]!) > keyIndent) {
      if (!value && cont.length === 0 && STRUCTURAL.test(lines[j]!.trim())) break // nested map or list
      if (value && STRUCTURAL.test(lines[j]!.trim()) && /^- |^[A-Za-z_][\w-]*: /.test(lines[j]!.trim())) break
      cont.push(lines[j]!.trim())
      j++
    }
    const text = [value, ...cont].filter(Boolean).join(' ')
    // wrapped text containing ": " or " #", or a one-line value containing ": " (both invalid YAML)
    if ((cont.length && /: | #/.test(text)) || (!cont.length && value && /: /.test(value))) {
      out.push(`${sp}${dash}${key}: ${JSON.stringify(text)}`)
      i = j - 1
    }
    else out.push(line)
  }
  return out
}

export function repairWrappedYaml(body: string, extension: string): string {
  if (!body.includes(': ')) return body
  const lines = body.split('\n')
  if (/^\.?ya?ml$/.test(extension)) return repairLines(lines).join('\n')
  if (!/^\.?md$/.test(extension)) return body
  // Markdown: only the front matter and the "---" field areas of ::blocks
  const out: string[] = []
  let i = 0
  const takeYaml = (start: number) => {
    let end = start
    while (end < lines.length && lines[end]!.trim() !== '---') end++
    out.push(...repairLines(lines.slice(start, end)))
    return end
  }
  if (lines[0]?.trim() === '---') { out.push(lines[0]!); i = takeYaml(1) }
  for (; i < lines.length; i++) {
    out.push(lines[i]!)
    if (/^\s*::[\w-]/.test(lines[i]!) && lines[i + 1]?.trim() === '---') {
      out.push(lines[i + 1]!)
      i = takeYaml(i + 2)
      if (i < lines.length) out.push(lines[i]!)
    }
  }
  return out.join('\n')
}
