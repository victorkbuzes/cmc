// Talks to the Git host (GitLab or GitHub) for the dashboard: what is waiting on staging,
// and "Publish to live" (one site's staging-<site> → main). The token stays on the server.

type Pending = {
  count: number
  commits: { sha: string, message: string, author: string, date: string }[]
  bySite: Record<string, { file: string, status: string }[]>
}

function cfg() {
  const c = useRuntimeConfig()
  const provider = (c.gitProvider || 'gitlab') as 'gitlab' | 'github'
  if (!c.gitToken) throw createError({ statusCode: 503, statusMessage: `${provider === 'gitlab' ? 'GitLab' : 'GitHub'} is not connected (NUXT_GIT_TOKEN)` })
  return { provider, repo: c.gitRepo, token: c.gitToken, gitlabUrl: (c.gitlabUrl || 'https://gitlab.com').replace(/\/$/, '') }
}

async function call<T>(url: string, token: string, provider: string, method = 'GET', body?: unknown): Promise<T> {
  const headers: Record<string, string> = provider === 'gitlab'
    ? { 'PRIVATE-TOKEN': token }
    : { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'websites-dashboard' }
  try {
    return await $fetch<T>(url, { method: method as 'GET', body: body as Record<string, unknown> | undefined, headers })
  }
  catch (e: any) {
    const m = e?.data?.message
    throw createError({ statusCode: e?.statusCode || 502, statusMessage: (typeof m === 'string' ? m : JSON.stringify(m)) || `${provider} request failed` })
  }
}

function group(files: { path: string, status: string }[]) {
  const sites = getSites()
  const bySite: Pending['bySite'] = {}
  for (const f of files) {
    const folder = f.path.split('/')[0] ?? ''
    const site = sites.find(s => s.folder === folder)
    const key = site ? site.key : (['base', 'core'].includes(folder) ? 'all' : 'other')
    ;(bySite[key] ||= []).push({ file: f.path.replace(`${folder}/`, ''), status: f.status })
  }
  return bySite
}

/** What is on a site's staging branch but not yet live. */
export async function pendingChanges(branch: string): Promise<Pending> {
  const { provider, repo, token, gitlabUrl } = cfg()
  if (provider === 'gitlab') {
    const api = `${gitlabUrl}/api/v4/projects/${encodeURIComponent(repo)}`
    const cmp = await call<{
      commits: { id: string, title: string, author_name: string, created_at: string }[]
      diffs: { new_path: string, new_file: boolean, deleted_file: boolean, renamed_file: boolean }[]
    }>(`${api}/repository/compare?from=main&to=${encodeURIComponent(branch)}&straight=false`, token, provider)
    // Commits that only bring main's shared changes into staging change nothing: ignore them.
    const commits = cmp.diffs.length ? cmp.commits.filter(c => !/^(Merge branch 'main'|Update staging-[\w-]+ with shared changes)/.test(c.title)) : []
    return {
      count: commits.length,
      commits: commits.slice(-30).reverse().map(c => ({ sha: c.id.slice(0, 8), message: c.title, author: c.author_name, date: c.created_at })),
      bySite: group(cmp.diffs.map(d => ({ path: d.new_path, status: d.new_file ? 'added' : d.deleted_file ? 'removed' : d.renamed_file ? 'renamed' : 'modified' }))),
    }
  }
  const cmp = await call<{
    ahead_by: number
    commits: { sha: string, commit: { message: string, author: { name: string, date: string } } }[]
    files?: { filename: string, status: string }[]
  }>(`https://api.github.com/repos/${repo}/compare/main...${encodeURIComponent(branch)}`, token, provider)
  const ghCommits = cmp.files?.length ? cmp.commits.filter(c => !/^(Merge branch 'main'|Update staging-[\w-]+ with shared changes)/.test(c.commit.message)) : []
  return {
    count: ghCommits.length,
    commits: ghCommits.slice(-30).reverse().map(c => ({ sha: c.sha.slice(0, 7), message: c.commit.message.split('\n')[0] ?? '', author: c.commit.author.name, date: c.commit.author.date })),
    bySite: group((cmp.files || []).map(f => ({ path: f.filename, status: f.status }))),
  }
}

/** Merge one site's staging branch into main. The pipeline then deploys only that site. */
export async function publishStaging(branch: string, message: string) {
  const { provider, repo, token, gitlabUrl } = cfg()
  if (provider === 'github') {
    await call(`https://api.github.com/repos/${repo}/merges`, token, provider, 'POST', { base: 'main', head: branch, commit_message: message })
    return
  }
  // GitLab: open (or reuse) a merge request <branch> → main, then accept it.
  const api = `${gitlabUrl}/api/v4/projects/${encodeURIComponent(repo)}`
  const open = await call<{ iid: number }[]>(`${api}/merge_requests?state=opened&source_branch=${encodeURIComponent(branch)}&target_branch=main`, token, provider)
  const mr = open[0] || await call<{ iid: number }>(`${api}/merge_requests`, token, provider, 'POST', {
    source_branch: branch, target_branch: 'main', title: message, remove_source_branch: false, squash: false,
  })
  // GitLab needs a moment to check a new merge request before it can be merged.
  let lastError: any
  for (let i = 0; i < 8; i++) {
    try {
      await call(`${api}/merge_requests/${mr.iid}/merge`, token, provider, 'PUT', { merge_commit_message: message, should_remove_source_branch: false })
      return
    }
    catch (e: any) {
      lastError = e
      if (![405, 406, 422].includes(e?.statusCode)) throw e
      await new Promise(r => setTimeout(r, 2000))
    }
  }
  throw createError({ statusCode: 409, statusMessage: `GitLab could not merge yet (${lastError?.statusMessage}). Open the merge request on GitLab to see why.` })
}
