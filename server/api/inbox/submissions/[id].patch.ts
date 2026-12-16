import mongoose from 'mongoose'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const id = getRouterParam(event, 'id')
  if (!id || !mongoose.isValidObjectId(id)) throw createError({ statusCode: 400 })
  const { status, note } = await readBody<{ status?: string, note?: string }>(event)
  const update: Record<string, unknown> = {}
  if (status && STATUSES.includes(status as never)) update.$set = { status }
  if (note?.trim()) update.$push = { notes: { text: note.trim().slice(0, 1000), by: user.name, at: new Date() } }
  if (!Object.keys(update).length) throw createError({ statusCode: 400, statusMessage: 'Nothing to update' })
  await useDb()
  const doc = await Submission.findByIdAndUpdate(id, update, { new: true }).select('-ip').lean()
  if (!doc) throw createError({ statusCode: 404 })
  return doc
})
