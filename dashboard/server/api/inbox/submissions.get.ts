export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const q = getQuery(event)
  const filter: Record<string, unknown> = {}
  // ?site=joywo shows one website; empty shows all of them
  if (typeof q.site === 'string' && getSites().some(s => s.key === q.site)) filter.site = q.site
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
