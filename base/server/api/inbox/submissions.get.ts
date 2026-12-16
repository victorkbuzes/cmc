export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const q = getQuery(event)
  const filter: Record<string, unknown> = {}
  // Default: this website only. ?site=all shows every website in the shared database.
  if (q.site !== 'all') filter.site = typeof q.site === 'string' && q.site ? q.site : useRuntimeConfig().public.siteKey
  if (q.type === 'join' || q.type === 'contact') filter.type = q.type
  if (typeof q.status === 'string' && STATUSES.includes(q.status as never)) filter.status = q.status
  if (typeof q.county === 'string' && (COUNTIES as readonly string[]).includes(q.county)) filter.county = q.county
  await useDb()
  const [items, counts] = await Promise.all([
    Submission.find(filter).sort({ createdAt: -1 }).limit(500).select('-ip').lean(),
    Submission.aggregate([{ $match: filter.site ? { site: filter.site } : {} }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
  ])
  const sites = await Submission.distinct('site')
  return { items, sites, counts: Object.fromEntries(counts.map((c: { _id: string, n: number }) => [c._id, c.n])) }
})
