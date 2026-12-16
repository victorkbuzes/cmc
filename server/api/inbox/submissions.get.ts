export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  const q = getQuery(event)
  const filter: Record<string, unknown> = {}
  if (q.type === 'join' || q.type === 'contact') filter.type = q.type
  if (typeof q.status === 'string' && STATUSES.includes(q.status as never)) filter.status = q.status
  if (typeof q.county === 'string' && (COUNTIES as readonly string[]).includes(q.county)) filter.county = q.county
  await useDb()
  const [items, counts] = await Promise.all([
    Submission.find(filter).sort({ createdAt: -1 }).limit(500).select('-ip').lean(),
    Submission.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
  ])
  return { items, counts: Object.fromEntries(counts.map((c: { _id: string, n: number }) => [c._id, c.n])) }
})
