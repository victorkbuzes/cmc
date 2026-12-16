// "Publish to live": merges the staging branch into main. The live websites rebuild from main.
export default defineEventHandler(async (event) => {
  const { user } = await requireRole(event, 'publisher')
  const pending = await pendingChanges()
  if (!pending.count) return { ok: true, message: 'Nothing to publish' }
  await github('/merges', {
    method: 'POST',
    body: { base: 'main', head: 'staging', commit_message: `Publish to live (${pending.count} change${pending.count === 1 ? '' : 's'}) by ${user.name}` },
  })
  return { ok: true, message: `Published ${pending.count} change${pending.count === 1 ? '' : 's'}. The live websites update in a few minutes.` }
})
