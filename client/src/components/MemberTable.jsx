import { useState } from 'react';
import { HiPencil, HiTrash } from 'react-icons/hi';
import { FaWhatsapp, FaFingerprint, FaHistory, FaBolt, FaRupeeSign, FaShieldAlt, FaCheckCircle, FaExclamationCircle, FaSpinner } from 'react-icons/fa';
import { getWhatsAppReminder } from '../api/admin';
import PhotoPreviewModal, { MemberProfileCell } from './PhotoPreviewModal';
import toast from 'react-hot-toast';

export default function MemberTable({ members, onEdit, onDelete, onRenew, onOpenLedger }) {
  const [loadingReminderId, setLoadingReminderId] = useState(null);
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const sendWhatsAppReminder = async (m) => {
    try {
      setLoadingReminderId(m.id);
      // Fetch predefined prompt directly from backend with live current plan and renewal fee
      const res = await getWhatsAppReminder(m.id);
      const { whatsapp_url, current_plan_name, formatted_fee } = res.data;
      if (whatsapp_url) {
        window.open(whatsapp_url, '_blank');
        toast.success(`Prompting WhatsApp fee renewal for ${m.name} (${current_plan_name} • ${formatted_fee})`);
      }
    } catch {
      // Robust client fallback
      const phone = m.phone ? String(m.phone).replace(/[^0-9]/g, '') : '';
      const cleanPhone = phone.startsWith('91') ? phone : `91${phone}`;
      const planName = m.active_plan_name || 'Gym Membership';
      const dueDate = m.effective_due_date ? new Date(m.effective_due_date).toLocaleDateString('en-IN') : 'soon';
      const msg = `🏋️ *RB FITNESS GANDEVI — MEMBERSHIP RENEWAL* 🏋️\n\nDear *${m.name}* (Biometric ID: *${m.biometric_id || m.id}*),\n\nThis is a friendly renewal notice from *RB Fitness Gandevi*.\n📋 *Current Plan:* ${planName}\n📅 *Due Date:* ${dueDate}\n\nPlease contact reception or Akshat Patel (+91 91730 82488) to clear your renewal fee and keep your biometric gate active.`;
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
    } finally {
      setLoadingReminderId(null);
    }
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-glacier-300">
      <table className="w-full text-xs text-left">
        <thead className="bg-navy text-white font-heading font-extrabold uppercase tracking-wider">
          <tr>
            <th className="px-3.5 py-3.5 text-white whitespace-nowrap">Profile & ID</th>
            <th className="px-3.5 py-3.5 text-white whitespace-nowrap">Member</th>
            <th className="px-3 py-3.5 text-white whitespace-nowrap">Contact</th>
            <th className="px-3 py-3.5 text-white whitespace-nowrap">Active Plan</th>
            <th className="px-3.5 py-3.5 text-white whitespace-nowrap">Effective Due Date (MAX)</th>
            <th className="px-3 py-3.5 text-center text-white whitespace-nowrap">Renewals</th>
            <th className="px-3 py-3.5 text-center text-white whitespace-nowrap">Biometric Gate</th>
            <th className="px-3.5 py-3.5 text-right text-white whitespace-nowrap">Payment Status</th>
            <th className="px-3.5 py-3.5 text-center text-white whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-glacier-200 bg-white/80">
          {members.length === 0 && (
            <tr>
              <td colSpan={9} className="text-center py-12 text-navy/60 font-medium">
                No member records match your criteria. Click "Add New Member" to enroll your first lifter.
              </td>
            </tr>
          )}
          {members.map((m) => {
            const isAccessActive = m.effective_status === 'active';
            const hasQueued = m.has_queued_renewal;

            return (
              <tr key={m.id} className="hover:bg-glacier-100/70 transition-colors">
                {/* 1. Profile Pic & Biometric ID */}
                <td className="px-3.5 py-3">
                  <MemberProfileCell member={m} onEnlarge={setPreviewPhoto} />
                </td>

                {/* 2. Member Name & Join Date */}
                <td className="px-3.5 py-3 whitespace-nowrap">
                  <h4 className="font-heading font-black text-sm text-navy">{m.name}</h4>
                  <span className="text-[10px] text-navy/60 font-medium">
                    Joined: {m.original_join_date || '—'}
                  </span>
                </td>

                {/* 2. Contact */}
                <td className="px-3 py-3">
                  <p className="font-semibold text-navy text-xs">{m.phone || '—'}</p>
                  <p className="text-[11px] text-navy/60 truncate max-w-[120px]" title={m.address}>
                    {m.address || 'Gandevi'}
                  </p>
                </td>

                {/* 3. Active Plan */}
                <td className="px-3 py-3">
                  <span className="font-heading font-extrabold text-glacier-800 text-xs block">
                    {m.active_plan_name || 'Standard'}
                  </span>
                  {hasQueued && (
                    <span className="inline-block mt-0.5 px-2 py-0.2 rounded-full bg-blue-100 text-blue-800 text-[9px] font-bold uppercase border border-blue-200">
                      Queued: {m.queued_subscription?.plan_name}
                    </span>
                  )}
                </td>

                {/* 4. Effective Due Date (MAX End Date across all tenures) */}
                <td className="px-3.5 py-3">
                  <span className="font-heading font-black text-xs text-navy block">
                    {m.effective_due_date ? new Date(m.effective_due_date).toLocaleDateString('en-IN') : '—'}
                  </span>
                  <span
                    className={`text-[10px] font-bold ${
                      isAccessActive ? 'text-green-700' : 'text-red-600'
                    }`}
                  >
                    {isAccessActive
                      ? `${m.days_left || 0} days left`
                      : `Expired ${Math.abs(m.days_left || 0)}d ago`}
                  </span>
                </td>

                {/* 5. Renewal Count (Append-Only Ledger Counter) */}
                <td className="px-3 py-3 text-center">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-heading font-extrabold uppercase ${
                      m.renewal_count > 0
                        ? 'bg-lemon text-navy shadow-sm'
                        : 'bg-glacier-100 text-navy/70'
                    }`}
                  >
                    {m.renewal_count === 0 ? 'Initial Plan' : `${m.renewal_count} ${m.renewal_count === 1 ? 'Renewal' : 'Renewals'}`}
                  </span>
                </td>

                {/* 6. Biometric Gate Sync Status */}
                <td className="px-3 py-3 text-center">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-heading font-bold uppercase border ${
                      isAccessActive
                        ? 'bg-green-100 text-green-800 border-green-300'
                        : 'bg-red-100 text-red-800 border-red-300'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isAccessActive ? 'bg-green-600 animate-pulse' : 'bg-red-600'
                      }`}
                    />
                    {isAccessActive ? 'Unlocked' : 'Blocked'}
                  </span>
                </td>

                {/* 7. Payment Status & Balances */}
                <td className="px-3.5 py-3 text-right">
                  <span className="font-bold text-navy text-xs block">
                    ₹{m.total_paid?.toLocaleString('en-IN') || 0}
                  </span>
                  {m.payment_status === 'partial' ? (
                    <span className="text-[10px] text-amber-700 font-extrabold block">
                      Due: ₹{m.balance_due?.toLocaleString('en-IN') || 0}
                    </span>
                  ) : (
                    <span className="text-[10px] text-green-700 font-bold uppercase">
                      Settled
                    </span>
                  )}
                </td>

                {/* 8. Actions */}
                <td className="px-3.5 py-3 text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    {/* Quick Renew Button */}
                    <button
                      onClick={() => onRenew(m)}
                      className="px-2.5 py-1 rounded-lg bg-lemon text-navy font-heading font-extrabold text-[11px] uppercase hover:bg-lemon-punch shadow-sm flex items-center gap-1 transition-transform hover:scale-105"
                      title="Renew Membership"
                    >
                      <FaBolt size={10} /> Renew
                    </button>

                    {/* Open Renewal & Payment Ledger */}
                    <button
                      onClick={() => onOpenLedger(m.id)}
                      className="p-1.5 rounded-lg text-glacier-700 hover:bg-glacier-200 transition-colors"
                      title="View Full Renewal & Payment Ledger"
                    >
                      <FaHistory size={13} />
                    </button>

                    {/* WhatsApp Predefined Fee Renewal Prompt (Always enabled for client demonstration & testing) */}
                    <button
                      onClick={() => sendWhatsAppReminder(m)}
                      disabled={loadingReminderId === m.id}
                      className="p-1.5 rounded-lg text-green-700 hover:bg-green-100 hover:scale-110 transition-all cursor-pointer shadow-sm bg-green-50"
                      title={`Prompt Fee Renewal on WhatsApp (${m.active_plan_name || 'Current Plan'}) — Ready for Client Demo`}
                    >
                      {loadingReminderId === m.id ? (
                        <FaSpinner size={14} className="animate-spin text-green-700" />
                      ) : (
                        <FaWhatsapp size={15} />
                      )}
                    </button>

                    {/* Edit Profile */}
                    <button
                      onClick={() => onEdit(m)}
                      className="p-1.5 rounded-lg text-navy/70 hover:bg-glacier-200 transition-colors"
                      title="Edit Profile"
                    >
                      <HiPencil size={14} />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => onDelete(m.id)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-100 hover:text-red-700 transition-colors"
                      title="Delete Member"
                    >
                      <HiTrash size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <PhotoPreviewModal
        photo={previewPhoto}
        onClose={() => setPreviewPhoto(null)}
      />
    </div>
  );
}
