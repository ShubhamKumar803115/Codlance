const { randomBytes } = require('crypto');
const connectDB = require('../../../../../lib/mongodb');
const { protect } = require('../../../../../lib/auth');
const { json, error, parseBody, phase } = require('../../../../../lib/helpers');

export async function POST(req, { params }) {
  try {
    await connectDB();
    const { Contest, Payment } = require('../../../../../models');
    const user = await protect(req);
    const { id } = await params;
    const body = await parseBody(req);
    const c = await Contest.findById(id);
    if (!c || c.status !== 'published') return error('Contest is not open for registration');
    const now = Date.now();
    if (now >= +new Date(c.registrationDeadline || c.startTime) || now >= +c.endTime) return error('Registration is closed');
    if (c.registered.some((rid) => rid.equals(user._id))) return error('You are already registered', 409);
    if (c.maxParticipants && c.registered.length >= c.maxParticipants) return error('This contest is full');
    if (c.isPrivate && body.inviteCode !== c.inviteCode) return error('Invalid invitation code', 403);
    if (c.isPaid && c.entryFee > 0) {
      const payment = await Payment.exists({ user: user._id, contest: c._id, status: 'paid' });
      if (!payment) return error('Payment is required to register for this contest', 402);
    }
    await Contest.updateOne({ _id: c._id, registered: { $ne: user._id } }, { $addToSet: { registered: user._id } });
    return json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const { Contest, Payment } = require('../../../../../models');
    const user = await protect(req);
    const { id } = await params;
    const c = await Contest.findById(id);
    if (!c) return error('Not found', 404);
    const paid = c.isPaid && c.entryFee > 0;
    const now = new Date();
    if (paid && now >= new Date(c.startTime)) {
      return error('Cannot cancel paid registration after the contest has started', 409);
    }
    if (now >= new Date(c.startTime)) return error('The contest has already started');

    if (paid) {
      if (!c.registered.some((registeredUser) => registeredUser.equals(user._id))) {
        return error('You are not registered for this contest', 409);
      }

      const refundId = `RFD_${randomBytes(6).toString('hex').toUpperCase()}`;
      const payment = await Payment.findOneAndUpdate(
        { user: user._id, contest: c._id, status: 'paid' },
        { $set: { status: 'refunded', refundId, refundedAt: now } },
        { new: true, sort: { createdAt: -1 } }
      );
      if (!payment) return error('Paid payment not found; registration was not cancelled', 409);

      const removal = await Contest.updateOne(
        { _id: c._id, registered: user._id, startTime: { $gt: now } },
        { $pull: { registered: user._id } }
      );
      if (!removal.modifiedCount) {
        const rollback = await Payment.updateOne(
          { _id: payment._id, status: 'refunded', refundId },
          { $set: { status: 'paid' }, $unset: { refundId: 1, refundedAt: 1 } }
        );
        if (!rollback.modifiedCount) return error(`Cancellation failed; contact support with refund ID ${refundId}`, 500);
        const currentContest = await Contest.findById(c._id).select('startTime');
        if (currentContest && new Date() >= new Date(currentContest.startTime)) {
          return error('Cannot cancel paid registration after the contest has started', 409);
        }
        return error('Registration could not be cancelled; no refund was issued', 409);
      }

      return json({
        message: 'Registration cancelled',
        refunded: true,
        refundAmount: c.entryFee,
        refundId,
      });
    }

    await Contest.updateOne({ _id: c._id }, { $pull: { registered: user._id } });
    return json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
