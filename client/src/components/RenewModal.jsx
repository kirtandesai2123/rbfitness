import { useState, useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import { FaCalendarAlt, FaRupeeSign, FaShieldAlt, FaClock, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { getPlans, getRenewalPreview, renewMember } from '../api/admin';
import toast from 'react-hot-toast';

export default function RenewModal({ member, onClose, onSuccess }) {
  const [plans, setPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [agreedPrice, setAgreedPrice] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [continueGrace, setContinueGrace] = useState(false);

  // Owner manual date override toggle
  const [enableOverride, setEnableOverride] = useState(false);
  const [overrideStartDate, setOverrideStartDate] = useState('');
  const [overrideEndDate, setOverrideEndDate] = useState('');

  // Preview calculation state
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load plans on mount
  useEffect(() => {
    getPlans()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setPlans(res.data);
          const initialPlan = res.data[0];
          setSelectedPlanId(initialPlan.id);
          setAgreedPrice(initialPlan.default_price);
          setAmountPaid(initialPlan.default_price);
        }
      })
      .catch(() => {
        const fallback = [
          { id: 1, name: '1 Month Membership', duration_days: 30, default_price: 1000 },
          { id: 2, name: '3 Months (Quarterly)', duration_days: 90, default_price: 2400 },
          { id: 3, name: '6 Months (Half-Yearly)', duration_days: 180, default_price: 4500 },
          { id: 4, name: '12 Months (Annual Elite)', duration_days: 365, default_price: 9000 },
          { id: 5, name: '1-on-1 Coaching with Akshat', duration_days: 30, default_price: 5000 },
        ];
        setPlans(fallback);
        setSelectedPlanId(1);
        setAgreedPrice(1000);
        setAmountPaid(1000);
      });
  }, []);

  // Fetch real-time automatic date preview whenever plan or grace-period toggle changes
  useEffect(() => {
    if (!member?.id || !selectedPlanId) return;

    setLoading(true);
    getRenewalPreview(member.id, {
      plan_id: selectedPlanId,
      continue_from_last_expiry: continueGrace,
    })
      .then((res) => {
        setPreview(res.data);
        if (res.data?.calculation) {
          setOverrideStartDate(res.data.calculation.startDate);
          setOverrideEndDate(res.data.calculation.endDate);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [member?.id, selectedPlanId, continueGrace]);

  const handlePlanChange = (planId) => {
    setSelectedPlanId(planId);
    const plan = plans.find((p) => String(p.id) === String(planId));
    if (plan) {
      setAgreedPrice(plan.default_price);
      setAmountPaid(plan.default_price);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        plan_id: selectedPlanId,
        agreed_price: parseFloat(agreedPrice),
        amount_paid: parseFloat(amountPaid),
        payment_mode: paymentMode,
        continue_from_last_expiry: continueGrace,
        notes,
      };

      if (enableOverride && overrideStartDate && overrideEndDate) {
        payload.override_dates = {
          start_date: overrideStartDate,
          end_date: overrideEndDate,
        };
      }

      await renewMember(member.id, payload);
      toast.success(`Renewal logged successfully for ${member.name}!`);
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to process renewal.');
    } finally {
      setSubmitting(false);
    }
  };

  const isExpired = member.effective_status === 'expired' || (member.days_left !== undefined && member.days_left < 0);
  const calc = preview?.calculation;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/75 backdrop-blur-sm p-4">
      <div className="glacier-card rounded-3xl shadow-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto border-2 border-glacier-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-glacier-300 bg-navy text-white rounded-t-3xl">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-lemon text-[10px]">APPEND-ONLY RENEWAL LEDGER</span>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-white font-mono text-[10px] font-bold">
                {member.biometric_id || 'ID'}
              </span>
            </div>
            <h2 className="font-heading font-black text-xl text-white">
              Renew Membership: {member.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-lemon transition-colors p-1"
            aria-label="Close modal"
          >
            <HiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-white/95">
          {/* Member Current Status Banner */}
          <div className="bg-glacier-light p-4 rounded-2xl border border-glacier-ice flex items-center justify-between">
            <div>
              <p className="text-[11px] font-heading font-bold text-navy/60 uppercase">
                Current Latest Expiry (MAX End Date)
              </p>
              <p className="font-heading font-black text-base text-navy">
                {member.effective_due_date ? new Date(member.effective_due_date).toLocaleDateString('en-IN') : 'No previous plan'}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-extrabold uppercase ${
                  isExpired ? 'bg-red-100 text-red-800 border border-red-300' : 'bg-green-100 text-green-800 border border-green-300'
                }`}
              >
                {isExpired ? <FaExclamationTriangle size={11} /> : <FaCheckCircle size={11} />}
                {isExpired ? 'Expired' : 'Active Access'}
              </span>
              <p className="text-[10px] text-navy/60 font-semibold mt-0.5">
                Renewals logged: <strong>{member.renewal_count || 0}</strong>
              </p>
            </div>
          </div>

          {/* 1. Plan Selection */}
          <div>
            <label className="block text-xs uppercase font-heading font-bold text-navy mb-1.5">
              Select Renewal Plan *
            </label>
            <select
              value={selectedPlanId}
              onChange={(e) => handlePlanChange(e.target.value)}
              required
              className="w-full bg-white border border-glacier-300 rounded-xl px-4 py-2.5 text-sm font-heading font-bold text-navy focus:ring-2 focus:ring-lemon outline-none"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{p.default_price} ({p.duration_days} Days)
                </option>
              ))}
            </select>
          </div>

          {/* 2. AUTOMATIC DATE CALCULATION DISPLAY (READ-ONLY) */}
          <div className="bg-navy p-5 rounded-2xl text-white shadow-md">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FaClock className="text-lemon" size={14} />
                <h4 className="font-heading font-bold text-xs uppercase text-lemon tracking-wider">
                  Automated Date Calculation (Zero Manual Input)
                </h4>
              </div>
              {calc && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-heading font-extrabold uppercase bg-white/20 text-white">
                  {calc.status === 'queued' ? 'Queued Renewal' : 'Active Today'}
                </span>
              )}
            </div>

            {loading ? (
              <p className="text-xs text-white/90 animate-pulse font-medium">Calculating optimal dates...</p>
            ) : calc ? (
              <div>
                <div className="grid grid-cols-2 gap-4 bg-white/10 p-3.5 rounded-xl border border-white/15 mb-2.5">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/80 block">
                      New Start Date
                    </span>
                    <span className="font-heading font-black text-base text-white">
                      {calc.startDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/80 block">
                      New Expiry Date
                    </span>
                    <span className="font-heading font-black text-base text-lemon">
                      {calc.endDate}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-white/90 leading-relaxed font-medium">
                  {calc.description}
                </p>
              </div>
            ) : null}
          </div>

          {/* Case B: Backdate / Grace Period Option (Shown only if previous plan is expired) */}
          {isExpired && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={continueGrace}
                  onChange={(e) => setContinueGrace(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-navy rounded border-amber-300 focus:ring-lemon"
                />
                <div>
                  <span className="text-xs font-heading font-bold text-navy uppercase block">
                    Continue from last expiry date (Grace Period)
                  </span>
                  <p className="text-[11px] text-navy/70 leading-relaxed mt-0.5">
                    Check this if the member continued working out without interruption. Start date will be set to{' '}
                    <strong>{member.effective_due_date ? new Date(new Date(member.effective_due_date).getTime() + 86400000).toISOString().slice(0, 10) : 'last expiry + 1 day'}</strong> so they do not receive free unpaid days.
                  </p>
                </div>
              </label>
            </div>
          )}

          {/* 3. Agreed Price & Payment Split */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1.5">
                Agreed Price (₹) *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-navy/60 pointer-events-none">
                  <FaRupeeSign size={13} />
                </span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  required
                  value={agreedPrice}
                  onChange={(e) => setAgreedPrice(e.target.value)}
                  className="w-full bg-white pl-8 pr-3 py-2 text-sm font-bold text-navy border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                />
              </div>
              <span className="text-[10px] text-navy/60 font-medium mt-0.5 block">
                Locks price for historical accuracy
              </span>
            </div>

            <div>
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1.5">
                Amount Paid Now (₹) *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-navy/60 pointer-events-none">
                  <FaRupeeSign size={13} />
                </span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  required
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="w-full bg-white pl-8 pr-3 py-2 text-sm font-bold text-navy border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                />
              </div>
              <span className="text-[10px] text-navy/60 font-medium mt-0.5 block">
                {parseFloat(amountPaid) < parseFloat(agreedPrice) ? (
                  <span className="text-amber-700 font-bold">
                    Partial: ₹{parseFloat(agreedPrice) - parseFloat(amountPaid || 0)} balance remaining
                  </span>
                ) : (
                  <span className="text-green-700 font-bold">Full payment</span>
                )}
              </span>
            </div>
          </div>

          {/* Payment Mode & Notes */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1.5">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full bg-white border border-glacier-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-navy focus:ring-2 focus:ring-lemon outline-none"
              >
                <option value="UPI">Google Pay / PhonePe (UPI)</option>
                <option value="Cash">Cash (Counter)</option>
                <option value="Card">Debit / Credit Card</option>
                <option value="NetBanking">Net Banking / NEFT</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1.5">
                Transaction / Receipt Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. UPI Ref / Cash receipt"
                className="w-full bg-white border border-glacier-300 rounded-xl px-3.5 py-2 text-sm text-navy focus:ring-2 focus:ring-lemon outline-none"
              />
            </div>
          </div>

          {/* Owner Override Section (Restricted to edge cases) */}
          <div className="pt-2 border-t border-glacier-200">
            <button
              type="button"
              onClick={() => setEnableOverride(!enableOverride)}
              className="text-xs font-heading font-bold text-navy/70 hover:text-navy flex items-center gap-1.5"
            >
              <FaShieldAlt size={12} className="text-navy" />
              {enableOverride ? 'Hide Owner Date Override' : 'Need manual date override? (Gym Owner Only)'}
            </button>

            {enableOverride && (
              <div className="mt-3 p-4 bg-yellow-50/80 border border-yellow-200 rounded-2xl grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-navy mb-1">
                    Override Start Date
                  </label>
                  <input
                    type="date"
                    value={overrideStartDate}
                    onChange={(e) => setOverrideStartDate(e.target.value)}
                    className="w-full bg-white border border-yellow-300 rounded-xl px-3 py-1.5 text-xs text-navy font-bold focus:ring-2 focus:ring-lemon outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase font-bold text-navy mb-1">
                    Override End Date
                  </label>
                  <input
                    type="date"
                    value={overrideEndDate}
                    onChange={(e) => setOverrideEndDate(e.target.value)}
                    className="w-full bg-white border border-yellow-300 rounded-xl px-3 py-1.5 text-xs text-navy font-bold focus:ring-2 focus:ring-lemon outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-glacier-200">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl border border-glacier-300 text-xs font-heading font-bold text-navy uppercase hover:bg-glacier-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-lemon text-xs py-2.5 px-6 shadow-md"
            >
              {submitting ? 'Appending Renewal...' : 'Confirm & Log Renewal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
