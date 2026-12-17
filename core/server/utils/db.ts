import mongoose from 'mongoose'

let connecting: Promise<typeof mongoose> | null = null

export async function useDb() {
  if (mongoose.connection.readyState === 1) return mongoose
  const { mongodbUri } = useRuntimeConfig()
  if (!mongodbUri) throw createError({ statusCode: 503, statusMessage: 'Database not configured (NUXT_MONGODB_URI)' })
  connecting ||= mongoose.connect(mongodbUri, { serverSelectionTimeoutMS: 8000 })
  try { return await connecting }
  catch (e) { connecting = null; throw e }
}

const submissionSchema = new mongoose.Schema({
  site: { type: String, required: true, index: true }, // which website it came from (siteKey)
  type: { type: String, enum: ['join', 'contact'], required: true, index: true },
  status: { type: String, enum: ['new', 'contacted', 'registered', 'closed'], default: 'new', index: true },
  fullName: { type: String, required: true },
  phone: String,
  email: String,
  county: { type: String, index: true },
  subCounty: String,
  interest: String,
  groupName: String,
  memberCount: String,
  topic: String,
  message: String,
  consentAt: { type: Date, required: true },
  notes: [{ text: String, by: String, at: { type: Date, default: Date.now } }],
  ip: String,
}, { timestamps: true })

type SubmissionDoc = mongoose.InferSchemaType<typeof submissionSchema>

export const Submission: mongoose.Model<SubmissionDoc> =
  (mongoose.models.Submission as mongoose.Model<SubmissionDoc> | undefined) || mongoose.model<SubmissionDoc>('Submission', submissionSchema)
