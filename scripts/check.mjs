// Checks one app before it is deployed. Used by the GitLab pipeline and on your computer:
//   npm run check -- joywo            (live build: no editor)
//   npm run check -- joywo staging    (staging build: with the editor)
//   npm run check -- dashboard
// Steps: 1) type check  2) build  3) start it and test it like a visitor (smoke test).
// Exits with an error if anything fails, which stops the pipeline before building images.
import { spawn, spawnSync } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import { readdirSync, readFileSync } from 'node:fs'

const app = process.argv[2]
const target = process.argv[3] || 'live'
const apps = ['joywo', 'site-2', 'site-3', 'dashboard']
if (!apps.includes(app) || !['live', 'staging'].includes(target)) {
  console.error(`Usage: npm run check -- <${apps.join('|')}> [live|staging]`)
  process.exit(2)
}
const isDashboard = app === 'dashboard'
const env = { ...process.env, ENABLE_EDITOR: target === 'staging' && !isDashboard ? 'true' : 'false' }
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'

function step(title, args) {
  console.log(`\n▶ ${title}`)
  const r = spawnSync(npx, args, { stdio: 'inherit', env, shell: process.platform === 'win32' })
  if (r.status !== 0) { console.error(`\n✗ ${title} failed`); process.exit(1) }
  console.log(`✓ ${title}`)
}

step(`Type check ${app}`, ['nuxt', 'typecheck', app])
step(`Build ${app} (${target})`, ['nuxt', 'build', app])

// ── Smoke test: start the built app and use it like a visitor
console.log(`\n▶ Smoke test ${app} (${target})`)
const port = 3900 + apps.indexOf(app)
const base = `http://127.0.0.1:${port}`
const server = spawn(process.execPath, [`${app}/.output/server/index.mjs`], {
  env: {
    ...env, PORT: String(port), HOST: '127.0.0.1', NODE_ENV: 'production',
    NUXT_APP_SECRET: 'check-only-secret-not-used-anywhere-0123456789',
    NUXT_DASHBOARD_PASSWORD: 'check-password', NUXT_MONGODB_URI: '',
    NUXT_PUBLIC_IS_STAGING: target === 'staging' ? 'true' : 'false',
    // Like a real server: the dashboard's site list comes from the environment
    ...(isDashboard ? { NUXT_DASHBOARD_SITES: JSON.stringify([{ key: 'joywo', name: 'Joyful Women Organization', folder: 'joywo', liveUrl: 'https://joywo.org', stagingUrl: 'https://staging.joywo.org', color: '#e2622d' }]) } : {}),
  },
  stdio: ['ignore', 'pipe', 'pipe'],
})
let serverLog = ''
server.stdout.on('data', d => (serverLog += d))
server.stderr.on('data', d => (serverLog += d))

let failures = 0
const ok = (cond, label, detail = '') => {
  console.log(`  ${cond ? '✓' : '✗'} ${label}${!cond && detail ? `: ${detail}` : ''}`)
  if (!cond) failures++
}
const get = (path, init) => fetch(base + path, { redirect: 'manual', ...init })
const post = (path, body, headers = {}) => get(path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) })

try {
  let up = false
  for (let i = 0; i < 60 && !up; i++) {
    try { await get(isDashboard ? '/login' : '/'); up = true }
    catch { await sleep(500) }
  }
  ok(up, 'App starts')
  if (!up) throw new Error('did not start')

  if (isDashboard) {
    ok((await get('/login')).status === 200, 'Login page loads')
    for (const p of ['/api/status', '/api/sites', '/api/inbox/submissions', '/api/inbox/export'])
      ok((await get(p)).status === 401, `${p} refuses visitors who are not logged in`)
    ok((await post('/api/publish', { site: 'joywo' })).status === 401, 'Publish refuses visitors who are not logged in')
    ok((await post('/api/auth/login', { username: 'admin', password: 'wrong' })).status === 401, 'Wrong password is rejected')
    ok((await post('/api/auth/login', { username: 'admin', password: 'admin' })).status === 401, 'Default admin/admin is rejected on a built dashboard')
    const login = await post('/api/auth/login', { username: 'admin', password: 'check-password' })
    ok(login.status === 200, 'Correct username and password logs in')
    const cookie = (login.headers.getSetCookie?.() || []).map(c => c.split(';')[0]).join('; ')
    const sites = await get('/api/sites', { headers: { cookie } })
    const list = sites.status === 200 ? (await sites.json()).sites : []
    ok(list?.[0]?.editUrl === 'https://staging.joywo.org/editor', 'Logged-in staff see the websites from NUXT_DASHBOARD_SITES', `status ${sites.status}`)
    ok((await get('/api/status', { headers: { cookie } })).status === 200, 'Dashboard status loads (websites, inbox, waiting changes)')
  }
  else {
    const home = await get('/')
    const html = await home.text()
    ok(home.status === 200, 'Homepage loads')
    ok(/<title>[^<]+<\/title>/.test(html), 'Homepage has a title (server-rendered)')
    ok(/og:image|og:title/.test(html), 'Homepage has share-preview tags')

    const sitemap = await get('/sitemap.xml')
    const xml = await sitemap.text()
    ok(sitemap.status === 200 && xml.includes('<urlset'), 'sitemap.xml works')
    const paths = [...xml.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map(m => m[1] || '/')
    ok(paths.length >= 5, `Sitemap lists the pages (${paths.length})`)
    const broken = []
    for (const p of paths) { const r = await get(p); if (r.status !== 200) broken.push(`${p} → ${r.status}`) }
    ok(!broken.length, `Every page in the sitemap loads (${paths.length - broken.length}/${paths.length})`, broken.join(', '))

    ok((await get('/robots.txt')).status === 200, 'robots.txt works')
    ok((await get('/this-page-does-not-exist-check')).status === 404, 'Unknown address shows "not found" (404)')
    if (target === 'live') ok((await get('/editor')).status === 404, 'Live build has no editor (/editor is 404)')

    // Pages built from blocks; drafts ("Show on website" off) only on staging
    const about = await get('/about')
    ok(about.status === 200 && (await about.text()).includes('page-body'), 'Editor pages load (/about)')
    // Every page made in the editor (content/pages) loads; drafts only on staging
    const pageFiles = readdirSync(`${app}/content/pages`).filter(f => f.endsWith('.md'))
    const pageProblems = []
    for (const f of pageFiles) {
      const draftPage = /^published:\s*false\s*$/m.test(readFileSync(`${app}/content/pages/${f}`, 'utf8').split('\n---')[0])
      const path = f === 'index.md' ? '/' : '/' + f.replace(/\.md$/, '')
      const want = draftPage && target === 'live' ? 404 : 200
      const r = await get(path)
      if (r.status !== want) pageProblems.push(`${path} → ${r.status} (expected ${want})`)
    }
    ok(!pageProblems.length, `Every editor page loads (${pageFiles.length} pages)`, pageProblems.join(', '))
    const contactHtml = await (await get('/contact')).text()
    ok(contactHtml.includes('id="c-name"'), 'Contact page has its form')
    if (pageFiles.includes('how-to-join.md')) ok((await (await get('/how-to-join')).text()).includes('id="fullName"'), 'How to join page has its form')

    const draft = await get('/example-page')
    if (target === 'live') ok(draft.status === 404, 'Draft pages are hidden on the live site')
    else if (draft.status === 200) {
      const d = await draft.text()
      ok(d.includes('Draft:') && d.includes('b-hero'), 'Draft pages show on staging, with their blocks')
    }

    const badJoin = await post('/api/join', { fullName: 'A', phone: '123', county: 'Mars', consent: false })
    ok(badJoin.status === 422, 'Join form rejects bad input')
    const badContact = await post('/api/contact', { fullName: '', email: 'not-an-email', message: 'hi' })
    ok(badContact.status === 422, 'Contact form rejects bad input')
    const noConsent = await post('/api/join', { fullName: 'Jane Wanjiku', phone: '0712345678', county: 'Nakuru', subCounty: 'Njoro', interest: 'new-group', consent: false })
    ok(noConsent.status === 422, 'Join form requires consent')
  }

  // Addresses we expect to be "not found" are logged by Nuxt too; those are not crashes
  const expected404 = ['/this-page-does-not-exist-check', '/editor', '/example-page']
  const crashes = serverLog.split('\n')
    .filter(l => /\[request error\]|unhandled(?!: false)|TypeError|ReferenceError/i.test(l))
    .filter(l => !(/\[request error\]/.test(l) && expected404.some(p => l.includes(`${port}${p}`))))
  ok(!crashes.length, 'No server errors while testing', crashes.slice(0, 3).join(' | '))
}
catch (e) {
  if (e.message !== 'did not start') { console.error(e); failures++ }
  else console.error(serverLog.slice(-2000))
}
finally {
  server.kill()
}

if (failures) { console.error(`\n✗ ${failures} check(s) failed for ${app} (${target})`); process.exit(1) }
console.log(`\n✓ All checks passed for ${app} (${target})`)
