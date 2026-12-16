// Small GitHub REST helper. The token stays on the server; the browser never sees it.
export async function github<T>(path: string, init: { method?: string, body?: unknown } = {}): Promise<T> {
  const { githubToken, githubRepo } = useRuntimeConfig()
  if (!githubToken) throw createError({ statusCode: 503, statusMessage: 'GitHub is not connected (NUXT_GITHUB_TOKEN)' })
  try {
    return await $fetch<T>(`https://api.github.com/repos/${githubRepo}${path}`, {
      method: (init.method || 'GET') as 'GET',
      body: init.body as Record<string, unknown> | undefined,
      headers: { Authorization: `Bearer ${githubToken}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'websites-dashboard' },
    })
  }
  catch (e: any) {
    throw createError({ statusCode: e?.statusCode || 502, statusMessage: e?.data?.message || 'GitHub request failed' })
  }
}

type Compare = {
  ahead_by: number
  commits: { sha: string, commit: { message: string, author: { name: string, date: string } } }[]
  files?: { filename: string, status: string }[]
}

/** What is on staging but not yet live, grouped by website folder. */
export async function pendingChanges() {
  const cmp = await github<Compare>('/compare/main...staging')
  const sites = getSites()
  const bySite: Record<string, { file: string, status: string }[]> = {}
  for (const f of cmp.files || []) {
    const folder = f.filename.split('/')[0]
    const site = sites.find(s => s.folder === folder)
    const key = site ? site.key : (folder === 'base' || folder === 'core' ? 'all' : 'other')
    ;(bySite[key] ||= []).push({ file: f.filename.replace(`${folder}/`, ''), status: f.status })
  }
  return {
    count: cmp.ahead_by,
    commits: cmp.commits.slice(-30).reverse().map(c => ({
      sha: c.sha.slice(0, 7), message: c.commit.message.split('\n')[0], author: c.commit.author.name, date: c.commit.author.date,
    })),
    bySite,
  }
}
