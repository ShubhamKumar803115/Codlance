const mongoose = require('mongoose');
const { Schema } = mongoose;
const oid = (ref) => ({ type: Schema.Types.ObjectId, ref });

/* ---------- User ---------- */
const userSchema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 3, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin', 'superadmin'], default: 'user' },
  resetHash: { type: String, select: false },
  resetExpires: Date,
}, { timestamps: true });

/* ---------- Problem ---------- */
const problemSchema = new Schema({
  slug: { type: String, unique: true, required: true },
  title: { type: String, required: true, trim: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'Expert'], required: true, index: true },
  topics: [String],
  description: { type: String, required: true },
  sampleInput: String,
  sampleOutput: String,
  explanation: String,
  timeLimit: { type: Number, default: 2 },
  memoryLimit: { type: Number, default: 256 },
  points: { type: Number, required: true },
  languages: { type: [String], default: ['C', 'C++', 'Python', 'Java', 'JavaScript'] },
  tests: { type: [{ input: String, output: String, hidden: { type: Boolean, default: true }, _id: false }], select: false },
}, { timestamps: true });

/* ---------- Contest ---------- */
const contestSchema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 3 },
  category: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Weekly Challenge', 'University Contest', 'Special Contest'], default: 'Beginner' },
  description: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'published', 'cancelled'], default: 'draft' },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  registrationDeadline: Date,
  durationMin: { type: Number, required: true, min: 5, max: 600 },
  maxParticipants: { type: Number, default: 0 },
  isPrivate: { type: Boolean, default: false },
  isPaid: { type: Boolean, default: false },
  entryFee: { type: Number, default: 0, min: 0 },
  prizePool: { type: Number, default: 0, min: 0 },
  inviteCode: String,
  problems: [oid('Problem')],
  registered: [oid('User')],
  createdBy: oid('User'),
}, { timestamps: true });

/* ---------- Participation ---------- */
const partSchema = new Schema({
  user: { ...oid('User'), required: true },
  contest: { ...oid('Contest'), required: true },
  startedAt: { type: Date, required: true },
  deadline: { type: Date, required: true },
});
partSchema.index({ user: 1, contest: 1 }, { unique: true });

/* ---------- Submission ---------- */
const subSchema = new Schema({
  user: { ...oid('User'), required: true, index: true },
  problem: { ...oid('Problem'), required: true, index: true },
  contest: oid('Contest'),
  language: { type: String, enum: ['C', 'C++', 'Python', 'Java', 'JavaScript'], required: true },
  code: { type: String, maxlength: 65536 },
  verdict: { type: String, required: true },
  timeMs: Number, memoryKb: Number, passed: Number, total: Number,
  points: { type: Number, default: 0 },
}, { timestamps: true });
subSchema.index({ contest: 1, createdAt: 1 });

/* ---------- Payment ---------- */
const paymentSchema = new Schema({
  user: { ...oid('User'), required: true, index: true },
  contest: { ...oid('Contest'), required: true, index: true },
  orderId: { type: String, required: true, unique: true },
  transactionId: { type: String, required: true, unique: true },
  method: { type: String, enum: ['UPI', 'Card'], required: true },
  amount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['created', 'paid', 'failed', 'refunded'], default: 'paid', required: true },
  refundId: String,
  refundedAt: Date,
}, { timestamps: true });
paymentSchema.index({ user: 1, contest: 1, status: 1 });

/* ---------- Feedback ---------- */
const feedbackSchema = new Schema({
  user: { ...oid('User'), required: true },
  topic: {
    type: String,
    enum: ['Refund Query', 'Suggestion', 'Appreciation', 'Other'],
    default: 'Suggestion',
  },
  referenceId: { type: String, trim: true },
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: ['open', 'reviewed', 'resolved'], default: 'open' },
  adminNote: { type: String, trim: true, maxlength: 1000 },
  adminReply: { type: String, trim: true, maxlength: 1000, default: '' },
  repliedAt: { type: Date },
  thread: {
    type: [{
      senderRole: { type: String, enum: ['user', 'admin'], required: true },
      text: { type: String, required: true, trim: true, maxlength: 1000 },
      createdAt: { type: Date, default: Date.now },
    }],
    default: [],
  },
}, { timestamps: true });
feedbackSchema.index({ user: 1, createdAt: -1 });

/* Guard against "Cannot overwrite model" in Next.js dev hot reload */
const User = mongoose.models.User || mongoose.model('User', userSchema);
const Problem = mongoose.models.Problem || mongoose.model('Problem', problemSchema);
const Contest = mongoose.models.Contest || mongoose.model('Contest', contestSchema);
const Participation = mongoose.models.Participation || mongoose.model('Participation', partSchema);
const Submission = mongoose.models.Submission || mongoose.model('Submission', subSchema);
const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
const Feedback = mongoose.models.Feedback || mongoose.model('Feedback', feedbackSchema);

module.exports = { User, Problem, Contest, Participation, Submission, Payment, Feedback };
