export default defineEventHandler(async (event) => {
  const ip = rateLimit(event)
  const body = await readValidatedBody(event, b => contactSchema.safeParse(b))
  if (!body.success) throw createError({ statusCode: 422, statusMessage: 'Check the form', data: body.error.flatten().fieldErrors })
  const d = body.data
  if (d.website) return { ok: true }

  await useDb()
  await Submission.create({
    site: useRuntimeConfig().public.siteKey, type: 'contact', fullName: d.fullName, email: d.email, phone: d.phone || undefined,
    topic: d.topic, message: d.message, consentAt: new Date(), ip,
  })
  return { ok: true }
})
