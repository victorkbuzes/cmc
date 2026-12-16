// Dashboard home: the websites, new form entries per site, and changes waiting to go live.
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

  let pending: Awaited<ReturnType<typeof pendingChanges>> | null = null
  let githubError = ''
  try { pending = await pendingChanges() }
  catch (e: any) { githubError = e?.statusMessage || 'GitHub not reachable' }

  return { user, sites, inbox, inboxError, pending, githubError }
})
