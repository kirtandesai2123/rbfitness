import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard, getMembers, createMember, getWhatsAppReminder } from '../../api/admin';
import { FaUsers, FaUserCheck, FaUserClock, FaRupeeSign, FaUserPlus, FaDatabase, FaArrowRight, FaReceipt, FaFingerprint, FaBolt, FaWhatsapp, FaQrcode, FaImage } from 'react-icons/fa';
import MemberModal from '../../components/MemberModal';
import QRCodeModal from '../../components/QRCodeModal';
import PhotoPreviewModal, { MemberProfileCell } from '../../components/PhotoPreviewModal';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    expiredMembers: 0,
    queuedRenewals: 0,
    partialPayments: 0,
    totalRevenue: 0,
    recentPayments: [],
  });
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const loadData = async () => {
    try {
      const [dashRes, memRes] = await Promise.all([
        getDashboard(),
        getMembers({ limit: 10 }),
      ]);
      setStats(dashRes.data);
      setMembers(memRes.data.members || []);
    } catch {
      toast.error('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddMember = async (formData) => {
    try {
      await createMember(formData);
      toast.success('Member created and initial tenure logged!');
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create member');
    }
  };

  const handleWhatsAppPrompt = async (m) => {
    try {
      const res = await getWhatsAppReminder(m.id);
      const { whatsapp_url, current_plan_name, formatted_fee } = res.data;
      if (whatsapp_url) {
        window.open(whatsapp_url, '_blank');
        toast.success(`Prompting WhatsApp fee renewal for ${m.name} (${current_plan_name} • ${formatted_fee})`);
      }
    } catch {
      const phone = m.phone ? String(m.phone).replace(/[^0-9]/g, '') : '';
      const cleanPhone = phone.startsWith('91') ? phone : `91${phone}`;
      const msg = `🏋️ *RB FITNESS GANDEVI* 🏋️\n\nDear *${m.name}* (Biometric ID: *${m.biometric_id || m.id}*),\nThis is a renewal notice for your gym membership (${m.active_plan_name || 'Gym Plan'}). Please contact reception or coach Akshat Patel (+91 91730 82488).`;
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-lemon">APPEND-ONLY RENEWAL SYSTEM</span>
              <span className="badge-glacier">FOUNDER: PRIYANK PATEL • COACH: AKSHAT PATEL</span>
            </div>
            <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-navy">
              RB Fitness Management Dashboard
            </h1>
            <p className="text-xs text-navy/70 mt-1">
              Atmiya Complex, Gandevi • Real-time Biometric & Renewal Ledger Metrics
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setQrModalOpen(true)}
              className="btn-navy-pill text-xs py-2 px-4 shadow-sm flex items-center gap-1.5 border border-lemon/40 bg-navy text-lemon hover:bg-navy-dark"
              title="Display or Print Reception Desk QR Code for self-enrollment"
            >
              <FaQrcode size={13} /> Reception QR Standee
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="btn-lemon text-xs py-2.5 px-4 shadow-sm"
            >
              <FaUserPlus size={13} /> Add Member
            </button>
            <Link
              to="/admin/members"
              className="btn-navy-outline text-xs py-2 px-4 bg-navy text-lemon hover:bg-navy-dark"
            >
              <FaDatabase size={13} /> Open Renewal Ledger
            </Link>
            <Link
              to="/admin/gallery"
              className="btn-navy-outline text-xs py-2 px-4 bg-navy text-lemon hover:bg-navy-dark flex items-center gap-1.5"
            >
              <FaImage size={13} /> Gym Photos (4 Slots)
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Total Enrolled */}
          <div className="glacier-card p-6 rounded-2xl border-2 border-glacier-300 flex items-center justify-between">
            <div>
              <p className="text-xs font-heading font-bold uppercase tracking-wider text-navy/70 mb-1">
                Total Lifters
              </p>
              <h3 className="font-heading font-extrabold text-3xl text-navy">{stats.totalMembers}</h3>
              <span className="text-[11px] font-semibold text-glacier-700">Gandevi community</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-navy text-lemon flex items-center justify-center">
              <FaUsers size={20} />
            </div>
          </div>

          {/* Active Access */}
          <div className="glacier-card p-6 rounded-2xl border-2 border-green-300 flex items-center justify-between">
            <div>
              <p className="text-xs font-heading font-bold uppercase tracking-wider text-green-800 mb-1">
                Active Gate Access
              </p>
              <h3 className="font-heading font-extrabold text-3xl text-green-700">{stats.activeMembers}</h3>
              <span className="text-[11px] font-semibold text-green-600">Biometric Unlocked</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
              <FaUserCheck size={20} />
            </div>
          </div>

          {/* Expired / Blocked */}
          <div className="glacier-card p-6 rounded-2xl border-2 border-red-300 flex items-center justify-between">
            <div>
              <p className="text-xs font-heading font-bold uppercase tracking-wider text-red-800 mb-1">
                Renewal Overdue
              </p>
              <h3 className="font-heading font-extrabold text-3xl text-red-600">{stats.expiredMembers}</h3>
              <span className="text-[11px] font-semibold text-red-500">Biometric Blocked</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
              <FaUserClock size={20} />
            </div>
          </div>

          {/* Total Revenue */}
          <div className="glacier-card p-6 rounded-2xl border-2 border-lemon flex items-center justify-between">
            <div>
              <p className="text-xs font-heading font-bold uppercase tracking-wider text-navy/80 mb-1">
                Total Collections
              </p>
              <h3 className="font-heading font-extrabold text-3xl text-navy">
                ₹{Number(stats.totalRevenue).toLocaleString('en-IN')}
              </h3>
              <span className="text-[11px] font-semibold text-glacier-800">
                {stats.queuedRenewals > 0 ? `${stats.queuedRenewals} queued renewals` : 'All payments recorded'}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-lemon text-navy flex items-center justify-center">
              <FaRupeeSign size={20} />
            </div>
          </div>
        </div>

        {/* Members & Renewal Status Overview */}
        <div className="glacier-card rounded-3xl p-7 border-2 border-glacier-300 shadow-xl mb-8">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-glacier-300/60">
            <div>
              <h2 className="font-heading font-extrabold text-xl text-navy">Member Access & Renewal Overview</h2>
              <p className="text-xs text-navy/70 mt-0.5">Biometric sync evaluates MAX(end_date) across all tenures</p>
            </div>
            <Link
              to="/admin/members"
              className="text-xs font-heading font-extrabold text-navy hover:text-glacier-700 transition-colors flex items-center gap-1.5 uppercase"
            >
              Open Full Ledger <FaArrowRight size={10} />
            </Link>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-glacier-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-navy text-white text-xs font-heading font-extrabold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5 text-white whitespace-nowrap">Profile & ID</th>
                  <th className="px-4 py-3.5 text-white whitespace-nowrap">Member</th>
                  <th className="px-4 py-3.5 text-white whitespace-nowrap">Phone</th>
                  <th className="px-4 py-3.5 text-white whitespace-nowrap">Current Plan</th>
                  <th className="px-4 py-3.5 text-white whitespace-nowrap">MAX Expiry Date</th>
                  <th className="px-4 py-3.5 text-center text-white whitespace-nowrap">Renewals</th>
                  <th className="px-4 py-3.5 text-center text-white whitespace-nowrap">Gate Access</th>
                  <th className="px-4 py-3.5 text-center text-white whitespace-nowrap">WhatsApp Prompt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-glacier-200 bg-white/80">
                {members.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-navy/60 font-medium">
                      No members registered yet. Click "Add Member" above to create the first record.
                    </td>
                  </tr>
                )}
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-glacier-100/60 transition-colors">
                    <td className="px-4 py-3.5">
                      <MemberProfileCell member={m} onEnlarge={setPreviewPhoto} />
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="font-heading font-bold text-navy block">{m.name}</span>
                      <span className="text-[10px] text-navy/55 font-medium">
                        Joined: {m.original_join_date || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-navy/80 font-medium whitespace-nowrap">
                      {m.phone || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-glacier-800 whitespace-nowrap">
                      {m.active_plan_name || 'Standard'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-navy/90 font-bold whitespace-nowrap">
                      {m.effective_due_date ? new Date(m.effective_due_date).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-navy text-center whitespace-nowrap">
                      {m.renewal_count || 0} {m.renewal_count === 1 ? 'renewal' : 'renewals'}
                    </td>
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-heading font-bold uppercase border ${
                          m.effective_status === 'active'
                            ? 'bg-green-100 text-green-800 border-green-200'
                            : 'bg-red-100 text-red-800 border-red-200'
                        }`}
                      >
                        {m.effective_status === 'active' ? '● Unlocked' : '● Blocked'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <button
                        onClick={() => handleWhatsAppPrompt(m)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-600 text-white text-[11px] font-heading font-extrabold uppercase hover:bg-green-700 transition-colors shadow-sm"
                        title={`Prompt fee renewal via WhatsApp (${m.active_plan_name || 'Current Plan'})`}
                      >
                        <FaWhatsapp size={13} />
                        Prompt Fee
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Payment Receipts */}
        {stats.recentPayments && stats.recentPayments.length > 0 && (
          <div className="glacier-card rounded-3xl p-6 border-2 border-glacier-300 shadow-md">
            <h3 className="font-heading font-extrabold text-base text-navy mb-4 flex items-center gap-2">
              <FaReceipt className="text-glacier-700" size={15} />
              Recent Payment Receipts (Immutable Ledger)
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {stats.recentPayments.map((p) => (
                <div key={p.id} className="bg-white p-3.5 rounded-2xl border border-glacier-200 shadow-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[10px] font-bold text-navy/60">#REC-{p.id}</span>
                    <span className="font-heading font-black text-green-700 text-sm">₹{p.amount}</span>
                  </div>
                  <h4 className="font-heading font-bold text-xs text-navy">{p.member_name}</h4>
                  <p className="text-[10px] text-navy/60 mt-0.5">
                    {p.payment_mode} • {new Date(p.created_at).toLocaleDateString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <MemberModal
          onClose={() => setModalOpen(false)}
          onSave={handleAddMember}
        />
      )}

      {qrModalOpen && (
        <QRCodeModal onClose={() => setQrModalOpen(false)} />
      )}

      <PhotoPreviewModal
        photo={previewPhoto}
        onClose={() => setPreviewPhoto(null)}
      />
    </div>
  );
}
