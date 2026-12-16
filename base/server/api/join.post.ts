export default defineEventHandler(async (event) => {
  const ip = rateLimit(event)
  const body = await readValidatedBody(event, b => joinSchema.safeParse(b))
  if (!body.success) throw createError({ statusCode: 422, statusMessage: 'Check the form', data: body.error.flatten().fieldErrors })
  const d = body.data
  if (d.website) return { ok: true } // bot filled the hidden field: pretend success, save nothing

  await useDb()
  await Submission.create({
    site: useRuntimeConfig().public.siteKey, type: 'join', fullName: d.fullName, phone: d.phone, email: d.email || undefined, county: d.county,
    subCounty: d.subCounty, interest: d.interest, groupName: d.groupName, memberCount: d.memberCount,
    message: d.message, consentAt: new Date(), ip,
  })
  return { ok: true }
})
