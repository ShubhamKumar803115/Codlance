const mongoose = require('mongoose');
const { Schema } = mongoose;
const oid = (ref) => ({ type: Schema.Types.ObjectId, ref });

const User = mongoose.model('User', new Schema({
  name: { type: String, required: true, trim: true, minlength: 3, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin', 'superadmin'], default: 'user' },
  resetHash: { type: String, select: false },
  resetExpires: Date,
}, { timestamps: true }));

const Problem = mongoose.model('Problem', new Schema({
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
}, { timestamps: true }));

const Contest = mongoose.model('Contest', new Schema({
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
  inviteCode: String,
  problems: [oid('Problem')],
  registered: [oid('User')],
  createdBy: oid('User'),
}, { timestamps: true }));

const partSchema = new Schema({
  user: { ...oid('User'), required: true },
  contest: { ...oid('Contest'), required: true },
  startedAt: { type: Date, required: true },
  deadline: { type: Date, required: true },
});
partSchema.index({ user: 1, contest: 1 }, { unique: true });
const Participation = mongoose.model('Participation', partSchema);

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
const Submission = mongoose.model('Submission', subSchema);

module.exports = { User, Problem, Contest, Participation, Submission };
