import { z } from 'zod'

// Shared between the browser (instant feedback) and the server (the real check).
export const COUNTIES = ['Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet', 'Embu', 'Garissa', 'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi', 'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu', 'Machakos', 'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa', "Murang'a", 'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua', 'Nyeri', 'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River', 'Tharaka-Nithi', 'Trans Nzoia', 'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot'] as const

// Accepts 07XXXXXXXX, 01XXXXXXXX, +2547..., 2541... ; stored as +254XXXXXXXXX
export const kenyanPhone = z.string().trim()
  .transform(v => v.replace(/[\s-]/g, ''))
  .refine(v => /^(?:\+?254|0)(?:7|1)\d{8}$/.test(v), 'Enter a Kenyan mobile number, like 0712 345 678')
  .transform(v => '+254' + v.replace(/^(?:\+?254|0)/, ''))

const consent = z.literal(true, { error: 'Please agree so we can contact you' })

export const joinSchema = z.object({
  fullName: z.string().trim().min(3, 'Enter your full name').max(100),
  phone: kenyanPhone,
  email: z.union([z.literal(''), z.email('Enter a valid email address')]).optional(),
  county: z.enum(COUNTIES, { error: 'Choose your county' }),
  subCounty: z.string().trim().min(2, 'Enter your sub-county or constituency').max(80),
  interest: z.enum(['new-group', 'existing-chama', 'join-group'], { error: 'Choose an option' }),
  groupName: z.string().trim().max(120).optional(),
  memberCount: z.enum(['15-20', '10-14', '21-30', '30+']).optional(),
  message: z.string().trim().max(2000).optional(),
  consent,
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
})

export const contactSchema = z.object({
  fullName: z.string().trim().min(3, 'Enter your full name').max(100),
  email: z.email('Enter a valid email address'),
  phone: z.union([z.literal(''), kenyanPhone]).optional(),
  topic: z.enum(['table-banking', 'clean-cooking', 'kitchen-garden', 'agribusiness', 'partnership', 'media', 'other'], { error: 'Choose a topic' }),
  message: z.string().trim().min(10, 'Tell us a little more').max(4000),
  consent,
  website: z.string().max(0).optional(),
})

export const INTEREST_LABELS: Record<string, string> = {
  'new-group': 'Register a new table group',
  'existing-chama': 'Affiliate an existing chama',
  'join-group': 'Join an existing group near me',
}
export const TOPIC_LABELS: Record<string, string> = {
  'table-banking': 'Table banking',
  'clean-cooking': 'Clean cooking / LPG',
  'kitchen-garden': 'Kitchen garden / agroforestry',
  'agribusiness': 'Poultry, BSF and agribusiness',
  'partnership': 'Partnership',
  'media': 'Media',
  'other': 'Other',
}
export const STATUSES = ['new', 'contacted', 'registered', 'closed'] as const
