const { randomUUID } = require('crypto');
const connectDB = require('../../../../lib/mongodb');
const { protect } = require('../../../../lib/auth');
const { json, error, parseBody } = require('../../../../lib/helpers');

const makeId = (prefix) => `${prefix}_${randomUUID().replace(/-/g, '').toUpperCase()}`;

export async function POST(req) {
  try {
    await connectDB();
    const { Contest, Payment } = require('../../../../models');
    const user = await protect(req);
    const body = await parseBody(req);
    if (!['UPI', 'Card'].includes(body.method)) return error('Payment method must be UPI or Card');
    if (!body.contestId) return error('Contest ID is required');

    const contest = await Contest.findById(body.contestId);
    if (!contest) return error('Contest not found', 404);
    if (!contest.isPaid || !(Number(contest.entryFee) > 0)) return error('This contest does not require payment');
    if (contest.status !== 'published') return error('Contest is not open for registration');
    const now = Date.now();
    if (now >= +new Date(contest.registrationDeadline || contest.startTime) || now >= +contest.endTime) {
      return error('Registration is closed');
    }
    if (contest.registered.some((registeredUser) => registeredUser.equals(user._id))) {
      const existingPayment = await Payment.findOne({ user: user._id, contest: contest._id, status: 'paid' })
        .sort({ createdAt: -1 });
      if (existingPayment) {
        return json({
          success: true,
          transactionId: existingPayment.transactionId,
          amount: existingPayment.amount,
        });
      }
      return error('You are already registered', 409);
    }
    if (contest.maxParticipants && contest.registered.length >= contest.maxParticipants) {
      return error('This contest is full');
    }
    if (contest.isPrivate && body.inviteCode !== contest.inviteCode) {
      return error('Invalid invitation code', 403);
    }

    const payment = await Payment.create({
      user: user._id,
      contest: contest._id,
      orderId: makeId('ORD'),
      transactionId: makeId('TXN'),
      method: body.method,
      amount: contest.entryFee,
      status: 'paid',
    });

    try {
      const registration = await Contest.updateOne(
        { _id: contest._id, status: 'published', registered: { $ne: user._id } },
        { $addToSet: { registered: user._id } }
      );
      if (!registration.modifiedCount) {
        await Payment.deleteOne({ _id: payment._id });
        return error('Unable to register for this contest', 409);
      }
    } catch (e) {
      await Payment.deleteOne({ _id: payment._id });
      throw e;
    }

    return json({ success: true, transactionId: payment.transactionId, amount: contest.entryFee });
  } catch (e) {
    if (e instanceof Response) return e;
    return error(e.message, 500);
  }
}
