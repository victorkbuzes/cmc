// "Publish to live" for ONE website: merges staging-<site> into main.
// The pipeline then rebuilds and deploys only that site.
export default defineEventHandler(async (event) => {
  const { user } = await requireRole(event, 'publisher')
  const { site: key } = await readBody<{ site?: string }>(event)
  const site = getSites().find(s => s.key === key)
  if (!site) throw createError({ statusCode: 400, statusMessage: 'Choose a website to publish' })
  const pending = await pendingChanges(site.branch)
  if (!pending.count) return { ok: true, message: `${site.name}: nothing to publish` }
  const n = `${pending.count} change${pending.count === 1 ? '' : 's'}`
  await publishStaging(site.branch, `Publish ${site.name} to live (${n}) by ${user.name}`)
  return { ok: true, message: `${site.name}: published ${n}. The live site updates when its deploy finishes (a few minutes).` }
})
