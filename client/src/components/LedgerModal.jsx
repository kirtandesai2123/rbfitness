import { useState, useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import { FaHistory, FaReceipt, FaPlus, FaRupeeSign, FaShieldAlt, FaCalendarCheck, FaClock, FaCheckCircle, FaExclamationCircle, FaWhatsapp } from 'react-icons/fa';
import { getMember, addSubscriptionPayment, getWhatsAppReminder } from '../api/admin';
import toast from 'react-hot-toast';

export default function LedgerModal({ memberId, onClose, onRefresh }) {
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);

  // Installment payment form state
  const [payingSubId, setPayingSubId] = useState(null);
  const [installmentAmount, setInstallmentAmount] = useState('');
  const [installmentMode, setInstallmentMode] = useState('UPI');
  const [installmentNotes, setInstallmentNotes] = useState('');
  const [savingPayment, setSavingPayment] = useState(false);

  const loadData = () => {
    setLoading(true);
    getMember(memberId)
      .then((res) => setMember(res.data))
      .catch((err) => toast.error(err.response?.data?.error || 'Failed to load ledger.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (memberId) loadData();
  }, [memberId]);

  const handleAddPayment = async (e) => {
    e.preventDefault();
    if (!payingSubId || !installmentAmount) return;

    setSavingPayment(true);
    try {
      await addSubscriptionPayment(payingSubId, {
        amount: parseFloat(installmentAmount),
        payment_mode: installmentMode,
        notes: installmentNotes,
      });
      toast.success('Installment payment recorded in ledger!');
      setPayingSubId(null);
      setInstallmentAmount('');
      setInstallmentNotes('');
      loadData();
      onRefresh?.();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to record payment.');
    } finally {
      setSavingPayment(false);
    }
  };

  const handlePromptWhatsApp = async () => {
    if (!member) return;
    try {
      const res = await getWhatsAppReminder(member.id);
      const { whatsapp_url, current_plan_name, formatted_fee } = res.data;
      if (whatsapp_url) {
        window.open(whatsapp_url, '_blank');
        toast.success(`Prompting WhatsApp fee renewal for ${member.name} (${current_plan_name} • ${formatted_fee})`);
      }
    } catch {
      const phone = member.phone ? String(member.phone).replace(/[^0-9]/g, '') : '';
      const cleanPhone = phone.startsWith('91') ? phone : `91${phone}`;
      const planName = member.active_plan_name || member.subscriptions?.[0]?.plan_name || 'Gym Plan';
      const dueDate = member.effective_due_date ? new Date(member.effective_due_date).toLocaleDateString('en-IN') : 'soon';
      const msg = `🏋️ *RB FITNESS GANDEVI* 🏋️\n\nDear *${member.name}* (Biometric ID: *${member.biometric_id || member.id}*),\nThis is a renewal notice for your gym membership (${planName}). Please contact reception or coach Akshat Patel (+91 91730 82488).`;
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/75 backdrop-blur-sm p-4">
      <div className="glacier-card rounded-3xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto border-2 border-glacier-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-glacier-300 bg-navy text-white rounded-t-3xl">
          <div className="flex items-center gap-3.5">
            {member?.photo_url && (
              <img
                src={member.photo_url}
                alt={member.name}
                className="w-12 h-12 rounded-2xl object-cover border-2 border-lemon shadow-md shrink-0"
              />
            )}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="badge-lemon text-[10px]">APPEND-ONLY RENEWAL LEDGER</span>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-white font-mono text-[10px] font-bold">
                  {member?.biometric_id || 'ID'}
                </span>
              </div>
              <h2 className="font-heading font-black text-xl text-white">
                {member?.name || 'Member'} — Complete Membership & Payment Ledger
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-lemon transition-colors p-1"
            aria-label="Close modal"
          >
            <HiX size={24} />
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-navy/60 font-medium">
            Loading member ledger and payment receipts...
          </div>
        ) : !member ? (
          <div className="p-12 text-center text-red-600 font-medium">
            Could not retrieve member records.
          </div>
        ) : (
          <div className="p-6 space-y-6 bg-white/95">
            {/* Summary Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-glacier-light p-3.5 rounded-2xl border border-glacier-ice">
                <span className="text-[10px] uppercase font-bold text-navy/60 block">Biometric ID</span>
                <span className="font-heading font-black text-sm text-navy">{member.biometric_id}</span>
              </div>
              <div className="bg-glacier-light p-3.5 rounded-2xl border border-glacier-ice">
                <span className="text-[10px] uppercase font-bold text-navy/60 block">Gate Access</span>
                <span className="font-heading font-bold text-xs uppercase text-navy flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      member.effective_status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                    }`}
                  />
                  {member.effective_status === 'active' ? 'Unlocked (Active)' : 'Locked (Expired)'}
                </span>
              </div>
              <div className="bg-glacier-light p-3.5 rounded-2xl border border-glacier-ice">
                <span className="text-[10px] uppercase font-bold text-navy/60 block">MAX End Date</span>
                <span className="font-heading font-black text-sm text-navy">
                  {member.effective_due_date ? new Date(member.effective_due_date).toLocaleDateString('en-IN') : '—'}
                </span>
              </div>
              <div className="bg-glacier-light p-3.5 rounded-2xl border border-glacier-ice">
                <span className="text-[10px] uppercase font-bold text-navy/60 block">Total Renewals</span>
                <span className="font-heading font-black text-sm text-navy">
                  {member.renewal_count || 0} renewals logged
                </span>
              </div>
            </div>

            {/* Quick Predefined WhatsApp Prompt Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-green-50 border border-green-200">
              <div>
                <h4 className="font-heading font-extrabold text-xs uppercase tracking-wider text-green-900 flex items-center gap-1.5">
                  <FaWhatsapp className="text-green-600" size={15} />
                  Predefined WhatsApp Fee Renewal Prompt
                </h4>
                <p className="text-xs text-green-800/80 mt-0.5 font-medium">
                  Includes current plan, renewal fee, and due date. Always enabled for testing & client demos.
                </p>
              </div>
              <button
                type="button"
                onClick={handlePromptWhatsApp}
                className="btn-lemon text-xs py-2 px-4 shadow-sm shrink-0 !bg-green-600 !text-white hover:!bg-green-700"
              >
                <FaWhatsapp size={14} /> Send WhatsApp Prompt
              </button>
            </div>

            {/* 1. Subscriptions Table (The Append-Only Renewal Ledger) */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading font-extrabold text-base text-navy flex items-center gap-2">
                  <FaHistory className="text-glacier-700" size={15} />
                  Membership Tenures (Append-Only Ledger)
                </h3>
                <span className="text-xs text-navy/60 font-semibold">
                  {member.subscriptions?.length || 0} tenure rows recorded
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-glacier-300">
                <table className="w-full text-xs text-left">
                  <thead className="bg-navy text-white font-heading font-extrabold uppercase">
                    <tr>
                      <th className="px-3.5 py-3 text-white">Plan Name</th>
                      <th className="px-3.5 py-3 text-white">Start Date</th>
                      <th className="px-3.5 py-3 text-white">End Date</th>
                      <th className="px-3 py-3 text-right text-white">Agreed Price</th>
                      <th className="px-3 py-3 text-right text-white">Paid</th>
                      <th className="px-3 py-3 text-center text-white">Status</th>
                      <th className="px-3 py-3 text-center text-white">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-glacier-200 bg-white">
                    {(!member.subscriptions || member.subscriptions.length === 0) && (
                      <tr>
                        <td colSpan={7} className="text-center py-6 text-navy/60 font-medium">
                          No membership tenures found.
                        </td>
                      </tr>
                    )}
                    {member.subscriptions?.map((sub) => (
                      <tr key={sub.id} className="hover:bg-glacier-50/80 transition-colors">
                        <td className="px-3.5 py-3 font-heading font-bold text-navy">
                          {sub.plan_name}
                        </td>
                        <td className="px-3.5 py-3 text-navy/80 font-medium">{sub.start_date}</td>
                        <td className="px-3.5 py-3 font-bold text-navy">{sub.end_date}</td>
                        <td className="px-3 py-3 text-right font-bold text-navy">₹{sub.agreed_price}</td>
                        <td className="px-3 py-3 text-right font-bold">
                          <span className={sub.balance > 0 ? 'text-amber-700' : 'text-green-700'}>
                            ₹{sub.total_paid}
                          </span>
                          {sub.balance > 0 && (
                            <span className="block text-[9px] text-red-600 font-semibold">
                              Due: ₹{sub.balance}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-extrabold uppercase ${
                              sub.status === 'active'
                                ? 'bg-green-100 text-green-800 border border-green-300'
                                : sub.status === 'queued'
                                ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                : 'bg-gray-100 text-gray-700 border border-gray-300'
                            }`}
                          >
                            {sub.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center">
                          {sub.balance > 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                setPayingSubId(sub.id);
                                setInstallmentAmount(sub.balance);
                              }}
                              className="text-[10px] font-heading font-bold uppercase text-navy bg-lemon px-2.5 py-1 rounded-lg hover:bg-lemon-punch transition-colors shadow-sm"
                            >
                              + Pay Part
                            </button>
                          ) : (
                            <span className="text-[10px] text-green-700 font-bold uppercase flex items-center justify-center gap-1">
                              <FaCheckCircle size={10} /> Settled
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Installment Payment Sub-form */}
            {payingSubId && (
              <form
                onSubmit={handleAddPayment}
                className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-2xl space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-heading font-extrabold text-xs uppercase text-navy">
                    Record Installment Payment for Subscription #{payingSubId}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setPayingSubId(null)}
                    className="text-xs text-navy/60 hover:text-navy font-bold"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-navy mb-1">
                      Installment Amount (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={installmentAmount}
                      onChange={(e) => setInstallmentAmount(e.target.value)}
                      className="w-full bg-white border border-yellow-300 rounded-xl px-3 py-1.5 text-xs text-navy font-bold focus:ring-2 focus:ring-lemon outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-navy mb-1">
                      Payment Mode
                    </label>
                    <select
                      value={installmentMode}
                      onChange={(e) => setInstallmentMode(e.target.value)}
                      className="w-full bg-white border border-yellow-300 rounded-xl px-3 py-1.5 text-xs text-navy font-bold focus:ring-2 focus:ring-lemon outline-none"
                    >
                      <option value="UPI">UPI (Google Pay / PhonePe)</option>
                      <option value="Cash">Cash (Counter)</option>
                      <option value="Card">Card</option>
                      <option value="NetBanking">Net Banking</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-navy mb-1">
                      Notes
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2nd Installment"
                      value={installmentNotes}
                      onChange={(e) => setInstallmentNotes(e.target.value)}
                      className="w-full bg-white border border-yellow-300 rounded-xl px-3 py-1.5 text-xs text-navy focus:ring-2 focus:ring-lemon outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPayment}
                    className="btn-lemon text-xs py-2 px-4 shadow-sm"
                  >
                    {savingPayment ? 'Recording...' : 'Save Payment to Ledger'}
                  </button>
                </div>
              </form>
            )}

            {/* 2. All Payments Table (Audit Trail) */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading font-extrabold text-base text-navy flex items-center gap-2">
                  <FaReceipt className="text-glacier-700" size={15} />
                  Payment Transaction Receipts
                </h3>
                <span className="text-xs text-navy/60 font-semibold">
                  {member.all_payments?.length || 0} transactions
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-glacier-300">
                <table className="w-full text-xs text-left">
                  <thead className="bg-navy text-white font-heading font-extrabold uppercase">
                    <tr>
                      <th className="px-3.5 py-2.5 text-white">Receipt #</th>
                      <th className="px-3.5 py-2.5 text-white">Date & Time</th>
                      <th className="px-3 py-2.5 text-white">Mode</th>
                      <th className="px-3 py-2.5 text-right text-white">Amount</th>
                      <th className="px-3.5 py-2.5 text-white">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-glacier-200 bg-white">
                    {(!member.all_payments || member.all_payments.length === 0) && (
                      <tr>
                        <td colSpan={5} className="text-center py-5 text-navy/60 font-medium">
                          No payment receipts found.
                        </td>
                      </tr>
                    )}
                    {member.all_payments?.map((pay) => (
                      <tr key={pay.id} className="hover:bg-glacier-50/80">
                        <td className="px-3.5 py-2.5 font-mono font-bold text-navy">
                          #REC-{String(pay.id).padStart(4, '0')}
                        </td>
                        <td className="px-3.5 py-2.5 text-navy/80">
                          {new Date(pay.created_at).toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-navy">{pay.payment_mode}</td>
                        <td className="px-3 py-2.5 text-right font-black text-green-700">
                          ₹{pay.amount}
                        </td>
                        <td className="px-3.5 py-2.5 text-navy/70 text-[11px]">{pay.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Static Profile Footer Info */}
            <div className="p-4 bg-glacier-light/60 rounded-2xl border border-glacier-ice text-xs text-navy/80 grid sm:grid-cols-3 gap-2">
              <div>
                <span className="font-bold text-navy block text-[11px] uppercase">Phone:</span>
                <span>{member.phone || '—'}</span>
              </div>
              <div>
                <span className="font-bold text-navy block text-[11px] uppercase">Address:</span>
                <span>{member.address || 'Gandevi, Navsari'}</span>
              </div>
              <div>
                <span className="font-bold text-navy block text-[11px] uppercase">Original Join Date:</span>
                <span>{member.original_join_date || '—'}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
