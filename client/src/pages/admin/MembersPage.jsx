import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getMembers, createMember, updateMember, deleteMember } from '../../api/admin';
import MemberTable from '../../components/MemberTable';
import MemberModal from '../../components/MemberModal';
import RenewModal from '../../components/RenewModal';
import LedgerModal from '../../components/LedgerModal';
import QRCodeModal from '../../components/QRCodeModal';
import toast from 'react-hot-toast';
import { FaSearch, FaUserPlus, FaFilter, FaDownload, FaHistory, FaBolt, FaSync, FaQrcode, FaImage, FaTachometerAlt } from 'react-icons/fa';

export default function MembersPage() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(false);

  // Modals state
  const [addEditModalOpen, setAddEditModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const [renewModalOpen, setRenewModalOpen] = useState(false);
  const [renewingMember, setRenewingMember] = useState(null);

  const [ledgerModalOpen, setLedgerModalOpen] = useState(false);
  const [ledgerMemberId, setLedgerMemberId] = useState(null);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMembers({
        search,
        status: statusFilter || undefined,
        page: pagination.page,
        limit: pagination.limit,
      });

      if (res.data && Array.isArray(res.data.members)) {
        setMembers(res.data.members);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      toast.error('Failed to load member records.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleOpenAdd = () => {
    setEditingMember(null);
    setAddEditModalOpen(true);
  };

  const handleOpenEdit = (member) => {
    setEditingMember(member);
    setAddEditModalOpen(true);
  };

  const handleOpenRenew = (member) => {
    setRenewingMember(member);
    setRenewModalOpen(true);
  };

  const handleOpenLedger = (memberId) => {
    setLedgerMemberId(memberId);
    setLedgerModalOpen(true);
  };

  const handleSaveAddEdit = async (formData) => {
    try {
      if (editingMember) {
        await updateMember(editingMember.id, formData);
        toast.success('Static profile updated successfully');
      } else {
        await createMember(formData);
        toast.success('New member registered and initial tenure logged!');
      }
      setAddEditModalOpen(false);
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this member and their complete renewal history from the database?')) return;
    try {
      await deleteMember(id);
      toast.success('Member record deleted');
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete member');
    }
  };

  const handleExportCSV = () => {
    if (members.length === 0) {
      toast.error('No members to export.');
      return;
    }

    const headers = 'ID,Biometric ID,Name,Phone,Email,Address,Active Plan,Effective Expiry (MAX),Renewals Count,Biometric Status,Total Paid,Balance Due\n';
    const rows = members.map((m) =>
      `"${m.id}","${m.biometric_id || ''}","${m.name}","${m.phone || ''}","${m.email || ''}","${m.address || ''}","${m.active_plan_name || ''}","${m.effective_due_date || ''}","${m.renewal_count || 0}","${m.biometric_status || ''}","${m.total_paid || 0}","${m.balance_due || 0}"`
    );
    const blob = new Blob([headers + rows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rb_fitness_ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast.success('Exported ledger to CSV');
  };

  return (
    <div className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-lemon">APPEND-ONLY RENEWAL LEDGER</span>
              <span className="badge-glacier">ATMIYA COMPLEX • GANDEVI</span>
            </div>
            <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-navy">
              Member Registry & Automated Renewals
            </h1>
            <p className="text-xs text-navy/70 mt-1">
              Separate member profiles, append-only membership tenures, automated date calculations, and biometric sync
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/dashboard"
              className="btn-navy-outline text-xs py-2 px-3.5 bg-white/80 border-navy text-navy hover:bg-navy hover:text-lemon flex items-center gap-1.5"
            >
              <FaTachometerAlt size={12} /> Dashboard
            </Link>
            <Link
              to="/admin/gallery"
              className="btn-navy-outline text-xs py-2 px-3.5 bg-white/80 border-navy text-navy hover:bg-navy hover:text-lemon flex items-center gap-1.5"
            >
              <FaImage size={12} /> Gym Photos (4 Slots)
            </Link>
            <button
              onClick={() => setQrModalOpen(true)}
              className="btn-navy-pill text-xs py-2 px-3.5 shadow-sm flex items-center gap-1.5 border border-lemon/40 bg-navy text-lemon hover:bg-navy-dark"
              title="Display or Print Reception Desk QR Code for self-enrollment"
            >
              <FaQrcode size={13} /> Reception QR Standee
            </button>
            <button
              onClick={fetchMembers}
              className="p-2 rounded-xl bg-white border border-glacier-300 text-navy hover:bg-glacier-100 transition-colors shadow-sm"
              title="Refresh Data"
            >
              <FaSync size={13} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={handleExportCSV}
              className="btn-navy-outline text-xs py-2 px-3.5 bg-white/80 border-navy text-navy hover:bg-navy hover:text-lemon"
            >
              <FaDownload size={13} /> Export Ledger CSV
            </button>
            <button
              onClick={handleOpenAdd}
              className="btn-lemon text-xs py-2.5 px-4 shadow-sm"
            >
              <FaUserPlus size={14} /> Add New Member
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="glacier-card p-4 rounded-2xl border-2 border-glacier-300 shadow-sm mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
          {/* Search */}
          <div className="relative w-full sm:w-96">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-glacier-700 pointer-events-none">
              <FaSearch size={14} />
            </span>
            <input
              type="text"
              placeholder="Search by name, biometric ID, phone or address..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="w-full bg-white pl-10 pr-4 py-2 text-sm text-navy border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon focus:border-navy outline-none"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <FaFilter className="text-glacier-700" size={14} />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="border border-glacier-300 rounded-xl px-3 py-2 text-xs font-heading font-bold text-navy uppercase focus:ring-2 focus:ring-lemon outline-none bg-white"
            >
              <option value="">All Members ({pagination.total})</option>
              <option value="active">Active Access (Gate Unlocked)</option>
              <option value="expired">Expired Access (Gate Blocked)</option>
              <option value="partial">Partial Payment Remaining</option>
            </select>
          </div>
        </div>

        {/* Member Table */}
        <div className="glacier-card rounded-3xl shadow-xl border-2 border-glacier-300 p-2 sm:p-4">
          <MemberTable
            members={members}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
            onRenew={handleOpenRenew}
            onOpenLedger={handleOpenLedger}
          />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 px-2 text-xs font-heading font-bold text-navy">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  className="px-3 py-1.5 rounded-lg border border-glacier-300 bg-white disabled:opacity-40 hover:bg-glacier-100"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPagination((prev) => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))
                  }
                  className="px-3 py-1.5 rounded-lg border border-glacier-300 bg-white disabled:opacity-40 hover:bg-glacier-100"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 1. Add / Edit Member Profile Modal */}
      {addEditModalOpen && (
        <MemberModal
          member={editingMember}
          onClose={() => setAddEditModalOpen(false)}
          onSave={handleSaveAddEdit}
        />
      )}

      {/* 2. Automated Smart Renewal Modal */}
      {renewModalOpen && renewingMember && (
        <RenewModal
          member={renewingMember}
          onClose={() => {
            setRenewModalOpen(false);
            setRenewingMember(null);
          }}
          onSuccess={fetchMembers}
        />
      )}

      {/* 3. Full Append-Only Ledger & Payment Receipts Modal */}
      {ledgerModalOpen && ledgerMemberId && (
        <LedgerModal
          memberId={ledgerMemberId}
          onClose={() => {
            setLedgerModalOpen(false);
            setLedgerMemberId(null);
          }}
          onRefresh={fetchMembers}
        />
      )}

      {/* 4. Reception QR Standee Modal */}
      {qrModalOpen && (
        <QRCodeModal onClose={() => setQrModalOpen(false)} />
      )}
    </div>
  );
}
