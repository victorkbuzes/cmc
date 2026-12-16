// "Publish to live": merges staging into main. The pipeline then deploys the live websites.
export default defineEventHandler(async (event) => {
  const { user } = await requireRole(event, 'publisher')
  const pending = await pendingChanges()
  if (!pending.count) return { ok: true, message: 'Nothing to publish' }
  const n = `${pending.count} change${pending.count === 1 ? '' : 's'}`
  await publishStaging(`Publish to live (${n}) by ${user.name}`)
  return { ok: true, message: `Published ${n}. The live websites update when the deploy pipeline finishes (a few minutes).` }
})
