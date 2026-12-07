import { useState } from 'react';
import { api } from '../services/api';
import { LuCheck, LuX } from 'react-icons/lu';

const APP_HANDLES = [
  ['GPay', 'okaxis'],
  ['PhonePe', 'ybl'],
  ['Paytm', 'paytm'],
  ['BHIM', 'upi'],
];

export default function CheckoutModal({ contest, inviteCode, onClose, onSuccess }) {
  const [method, setMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' });
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [err, setErr] = useState('');

  const pay = async (e) => {
    e.preventDefault();
    setErr('');
    if (method === 'UPI' && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      setErr('Enter a valid demo UPI ID.');
      return;
    }
    if (method === 'Card') {
      const digits = card.number.replace(/\D/g, '');
      if (digits.length !== 16 || !/^\d{2}\/\d{2}$/.test(card.expiry) || !/^\d{3,4}$/.test(card.cvv)) {
        setErr('Enter valid demo card details.');
        return;
      }
    }

    setProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const result = await api('/payments/checkout', {
        method: 'POST',
        body: { contestId: contest._id, method, inviteCode },
      });
      setReceipt(result);
      onSuccess();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setProcessing(false);
    }
  };

  const amount = Number(contest.entryFee).toLocaleString('en-IN');

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !processing) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
        className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Codlance Pay · Demo</p>
            <h2 id="checkout-title" className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {receipt ? 'Payment confirmed' : 'Complete registration'}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{contest.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            aria-label="Close checkout"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <LuX size={18} />
          </button>
        </div>

        {receipt ? (
          <div className="p-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
              <LuCheck size={26} />
            </span>
            <p className="mt-4 text-lg font-bold text-slate-900 dark:text-white">You’re registered!</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Demo payment of ₹{Number(receipt.amount).toLocaleString('en-IN')} completed.
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-left dark:bg-slate-800">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Transaction ID</div>
              <div className="mt-1 break-all font-mono text-sm font-semibold text-slate-800 dark:text-slate-100">
                {receipt.transactionId}
              </div>
            </div>
            <button type="button" onClick={onClose} className="btn-grad mt-5 w-full">Done</button>
          </div>
        ) : (
          <form onSubmit={pay} className="space-y-5 p-5">
            <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 dark:bg-emerald-950/30">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Entry fee</span>
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">₹{amount}</span>
            </div>

            <div>
              <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {['UPI', 'Card'].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setMethod(option);
                      setErr('');
                    }}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      method === option
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              {method === 'UPI' ? (
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="demo-upi">
                    UPI ID
                  </label>
                  <input
                    id="demo-upi"
                    autoComplete="off"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    placeholder="student@okaxis"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                  <div className="flex flex-wrap gap-2">
                    {APP_HANDLES.map(([app, handle]) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setUpiId(`${upiId.split('@')[0] || 'student'}@${handle}`)}
                        className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:text-emerald-300"
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="demo-card-number">
                    Card number
                  </label>
                  <input
                    id="demo-card-number"
                    autoComplete="off"
                    inputMode="numeric"
                    maxLength={19}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    placeholder="1234 5678 9012 3456"
                    value={card.number}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                      setCard({ ...card, number: digits.replace(/(\d{4})(?=\d)/g, '$1 ') });
                    }}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="demo-card-expiry">
                        Expiry
                      </label>
                      <input
                        id="demo-card-expiry"
                        autoComplete="off"
                        inputMode="numeric"
                        maxLength={5}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        placeholder="MM/YY"
                        value={card.expiry}
                        onChange={(e) => setCard({ ...card, expiry: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="demo-card-cvv">
                        CVV
                      </label>
                      <input
                        id="demo-card-cvv"
                        type="password"
                        autoComplete="off"
                        inputMode="numeric"
                        maxLength={4}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        placeholder="•••"
                        value={card.cvv}
                        onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
              Demo checkout only. No real payment is processed; payment details are not sent or stored.
            </p>
            {err && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{err}</p>}
            <button type="submit" disabled={processing} className="btn-grad w-full disabled:cursor-wait disabled:opacity-70">
              {processing ? 'Processing…' : `Pay ₹${amount}`}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
