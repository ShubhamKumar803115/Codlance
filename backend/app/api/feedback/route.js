const connectDB = require('../../../lib/mongodb');
const { protect, requireAdmin } = require('../../../lib/auth');
const { json, error, parseBody, getParams } = require('../../../lib/helpers');
const mongoose = require('mongoose');

const TOPICS = ['Refund Query', 'Suggestion', 'Appreciation', 'Other'];
const STATUSES = ['open', 'reviewed', 'resolved'];
const feedbackFields = 'user topic referenceId message status adminNote adminReply repliedAt thread createdAt';
const userFeedbackFields = 'topic referenceId message status adminReply repliedAt thread createdAt';

function withConversation(feedback) {
  const thread = Array.isArray(feedback.thread)
    ? feedback.thread.map((entry) => (typeof entry.toObject === 'function' ? entry.toObject() : entry))
    : [];
  if (!thread.some((entry) => entry.senderRole === 'user')) {
    thread.unshift({
      senderRole: 'user',
      text: feedback.message,
      createdAt: feedback.createdAt || feedback.updatedAt || new Date(),
    });
  }
  if (feedback.adminReply && !thread.some((entry) => entry.senderRole === 'admin' && entry.text === feedback.adminReply)) {
    thread.push({
      senderRole: 'admin',
      text: feedback.adminReply,
      createdAt: feedback.repliedAt || feedback.updatedAt || new Date(),
    });
  }
  return { ...feedback, thread };
}

function userConversation(feedback) {
  const { _id, topic, referenceId, message, status, adminReply, repliedAt, createdAt, thread } = withConversation(feedback);
  return { _id, topic, referenceId, message, status, adminReply, repliedAt, createdAt, thread };
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    },
  });
}

export async function GET(req) {
  try {
    await connectDB();
    const user = await protect(req);
    const { Feedback } = require('../../../models');
    if (['admin', 'superadmin'].includes(user.role)) {
      const params = getParams(req);
      const filter = {};
      if (params.topic && params.topic !== 'All') {
        if (!TOPICS.includes(params.topic)) return error('Choose a valid support topic');
        filter.topic = params.topic;
      }
      if (params.status && params.status !== 'All') {
        if (!STATUSES.includes(params.status)) return error('Choose a valid query status');
        filter.status = params.status;
      }
      const feedback = await Feedback.find(filter)
        .select(feedbackFields)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .lean();
      return json({ feedback: feedback.map(withConversation) });
    }
    const feedback = await Feedback.find({ user: user._id })
      .select(userFeedbackFields)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return json({ feedback: feedback.map(userConversation) });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}

export async function PATCH(req) {
  try {
    await connectDB();
    const user = await protect(req);
    requireAdmin(user);
    const { Feedback } = require('../../../models');
    const body = await parseBody(req);
    const feedbackId = body.feedbackId || body.id;
    if (typeof feedbackId !== 'string' || !mongoose.isValidObjectId(feedbackId)) {
      return error('A valid feedback ID is required');
    }

    const feedback = await Feedback.findById(feedbackId);
    if (!feedback) return error('Feedback not found', 404);
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) return error('Choose a valid query status');
      feedback.status = body.status;
    }
    if (body.adminNote !== undefined) {
      if (typeof body.adminNote !== 'string') return error('Admin note must be text');
      const adminNote = body.adminNote.trim();
      if (adminNote.length > 1000) return error('Admin note must be 1000 characters or fewer');
      feedback.adminNote = adminNote;
    }
    if (body.adminReply !== undefined) {
      if (typeof body.adminReply !== 'string') return error('Admin reply must be text');
      const adminReply = body.adminReply.trim();
      if (!adminReply) return error('Admin reply is required');
      if (adminReply.length > 1000) return error('Admin reply must be 1000 characters or fewer');
      const repliedAt = new Date();
      const thread = withConversation(feedback.toObject()).thread;
      thread.push({ senderRole: 'admin', text: adminReply, createdAt: repliedAt });
      feedback.adminReply = adminReply;
      feedback.repliedAt = repliedAt;
      feedback.thread = thread;
      if (body.status === undefined && feedback.status === 'open') feedback.status = 'reviewed';
    }
    if (body.status === undefined && body.adminNote === undefined && body.adminReply === undefined) {
      return error('Provide a status, admin note, or admin reply to update');
    }

    await feedback.save();
    await feedback.populate('user', 'name email');
    return json({ feedback: withConversation(feedback.toObject()) });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const user = await protect(req);
    const { Feedback } = require('../../../models');
    const body = await parseBody(req);

    const feedbackId = body.feedbackId || body.id;
    if (body.action === 'resolve' || body.status === 'resolved') {
      if (typeof feedbackId !== 'string' || !mongoose.isValidObjectId(feedbackId)) {
        return error('A valid feedback ID is required');
      }
      const feedback = await Feedback.findOneAndUpdate(
        { _id: feedbackId, user: user._id },
        { $set: { status: 'resolved' } },
        { new: true }
      ).select(feedbackFields).lean();
      if (!feedback) return error('Feedback not found', 404);
      return json({ feedback: userConversation(feedback) });
    }

    if (body.followUpMessage !== undefined) {
      if (typeof feedbackId !== 'string' || !mongoose.isValidObjectId(feedbackId)) {
        return error('A valid feedback ID is required');
      }
      if (typeof body.followUpMessage !== 'string') return error('Follow-up message must be text');
      const followUpMessage = body.followUpMessage.trim();
      if (!followUpMessage) return error('Follow-up message is required');
      if (followUpMessage.length > 1000) return error('Follow-up message must be 1000 characters or fewer');
      const existing = await Feedback.findOne({ _id: feedbackId, user: user._id });
      if (!existing) return error('Feedback not found', 404);
      if (existing.status === 'resolved') return error('Cannot add a follow-up to a resolved query', 400);
      existing.thread = withConversation(existing.toObject()).thread;
      existing.thread.push({ senderRole: 'user', text: followUpMessage, createdAt: new Date() });
      await existing.save();
      return json({ feedback: userConversation(existing.toObject()) });
    }
    if (feedbackId) return error('Choose a valid feedback action');

    const topic = body.topic || 'Suggestion';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (body.referenceId !== undefined && typeof body.referenceId !== 'string') {
      return error('Reference ID must be text');
    }
    const referenceId = typeof body.referenceId === 'string' ? body.referenceId.trim() : '';

    if (!TOPICS.includes(topic)) return error('Choose a valid support topic');
    if (!message) return error('Message is required');
    if (message.length > 1000) return error('Message must be 1000 characters or fewer');

    const saved = await Feedback.create({
      user: user._id,
      topic,
      referenceId: referenceId || undefined,
      message,
      thread: [{ senderRole: 'user', text: message, createdAt: new Date() }],
    });
    return json({ feedback: userConversation(saved.toObject()) }, 201);
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
