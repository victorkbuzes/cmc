// Dashboard home: the websites, new form entries per site, and each site's changes waiting to go live.
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const sites = getSites()

  let inbox: Record<string, number> = {}
  let inboxError = ''
  try {
    await useDb()
    const rows = await Submission.aggregate([{ $match: { status: 'new' } }, { $group: { _id: '$site', n: { $sum: 1 } } }])
    inbox = Object.fromEntries(rows.map((r: { _id: string, n: number }) => [r._id, r.n]))
  }
  catch (e: any) { inboxError = e?.statusMessage || 'Database not reachable' }

  // Each site has its own staging branch, so each has its own list of changes
  const pending: Record<string, Awaited<ReturnType<typeof pendingChanges>> | null> = {}
  let gitError = ''
  await Promise.all(sites.map(async (s) => {
    try { pending[s.key] = await pendingChanges(s.branch) }
    catch (e: any) { pending[s.key] = null; gitError ||= e?.statusMessage || 'Git host not reachable' }
  }))

  return { user, sites, inbox, inboxError, pending, gitError }
})
