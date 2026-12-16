// `npm run dev` — starts the staff dashboard and a website (with the editor) together.
//   npm run dev            → dashboard on :4000 + joywo on :3000
//   npm run dev -- site-2  → dashboard on :4000 + site-2 on :3002
import { spawn } from 'node:child_process'

const site = process.argv[2] || 'joywo'
const ports = { 'joywo': 3000, 'site-2': 3002, 'site-3': 3003 }
const sitePort = ports[site] || 3000

const apps = [
  { name: 'dashboard', color: 35, args: ['dev', 'dashboard', '--port', '4000'], env: {} },
  { name: site, color: 33, args: ['dev', site, '--port', String(sitePort)], env: { ENABLE_EDITOR: 'true' } },
]

const children = apps.map(({ name, color, args, env }) => {
  const child = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['nuxt', ...args], {
    env: { ...process.env, ...env, FORCE_COLOR: '1' },
    shell: process.platform === 'win32',
  })
  const tag = `\x1b[${color}m[${name}]\x1b[0m `
  const pipe = stream => stream.on('data', d => String(d).split('\n').filter(Boolean).forEach(l => process.stdout.write(tag + l + '\n')))
  pipe(child.stdout)
  pipe(child.stderr)
  child.on('exit', code => { console.log(`${tag}stopped (${code})`); stopAll() })
  return child
})

setTimeout(() => {
  console.log('\n  Dashboard:  http://localhost:4000   (local login: any name, password "dev")')
  console.log(`  Website:    http://localhost:${sitePort}   (editor button bottom-left)\n`)
}, 4000)

let stopping = false
function stopAll() {
  if (stopping) return
  stopping = true
  children.forEach(c => c.kill('SIGINT'))
  setTimeout(() => process.exit(0), 1500)
}
process.on('SIGINT', stopAll)
process.on('SIGTERM', stopAll)
