// CSV download of join requests, e.g. to share with county coordinators.
export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  await useDb()
  const rows = await Submission.find({ type: 'join' }).sort({ createdAt: -1 }).lean()
  const cols = ['createdAt', 'status', 'fullName', 'phone', 'email', 'county', 'subCounty', 'interest', 'groupName', 'memberCount', 'message'] as const
  const esc = (v: unknown) => {
    let s = v instanceof Date ? v.toISOString() : String(v ?? '')
    if (/^[=+\-@]/.test(s)) s = `'${s}` // stop spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`
  }
  const csv = [cols.join(','), ...rows.map(r => cols.map(c => esc((r as Record<string, unknown>)[c])).join(','))].join('\n')
  setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
  setHeader(event, 'Content-Disposition', `attachment; filename="joywo-join-requests-${new Date().toISOString().slice(0, 10)}.csv"`)
  return '﻿' + csv
})
