import { useState, useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import { FaUser, FaPhone, FaFingerprint, FaMapMarkerAlt, FaEnvelope, FaRupeeSign, FaDumbbell } from 'react-icons/fa';
import { getPlans, getNextMemberId } from '../api/admin';
import SelfieCapture from './SelfieCapture';

export default function MemberModal({ member, onClose, onSave }) {
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    biometric_id: '',
    email: '',
    age: '',
    gender: 'male',
    address: 'Gandevi, Navsari',
    photo_url: '',
    plan_id: 1,
    agreed_price: 1000,
    amount_paid: 1000,
    payment_mode: 'UPI',
    notes: '',
  });

  const isEdit = !!member?.id;

  useEffect(() => {
    getPlans()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setPlans(res.data);
          if (!isEdit) {
            const first = res.data[0];
            setForm((prev) => ({
              ...prev,
              plan_id: first.id,
              agreed_price: first.default_price,
              amount_paid: first.default_price,
            }));
          }
        }
      })
      .catch(() => {});

    if (isEdit) {
      setForm({
        name: member.name || '',
        phone: member.phone || '',
        biometric_id: member.biometric_id || '',
        email: member.email || '',
        age: member.age || '',
        gender: member.gender || 'male',
        address: member.address || '',
        photo_url: member.photo_url || '',
        notes: member.notes || '',
      });
    } else {
      getNextMemberId()
        .then((res) => {
          if (res.data?.next_biometric_id) {
            setForm((prev) => ({
              ...prev,
              biometric_id: String(res.data.next_biometric_id),
            }));
          }
        })
        .catch(() => {});
    }
  }, [member, isEdit]);

  const handlePlanChange = (planId) => {
    const plan = plans.find((p) => String(p.id) === String(planId));
    setForm((prev) => ({
      ...prev,
      plan_id: planId,
      agreed_price: plan ? plan.default_price : prev.agreed_price,
      amount_paid: plan ? plan.default_price : prev.amount_paid,
    }));
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/75 backdrop-blur-sm p-4">
      <div className="glacier-card rounded-3xl shadow-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto border-2 border-glacier-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-glacier-300 bg-navy text-white rounded-t-3xl">
          <div>
            <span className="badge-lemon text-[10px] mb-1">
              {isEdit ? 'EDIT MEMBER PROFILE' : 'ENROLL NEW MEMBER'}
            </span>
            <h2 className="font-heading font-black text-xl text-white">
              {isEdit ? `Edit Profile: ${member.name}` : 'Register New Gym Member'}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4 bg-white/95">
          {/* Static Identity Section */}
          <div className="grid grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                Full Name *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-glacier-700 pointer-events-none">
                  <FaUser size={12} />
                </span>
                <input
                  name="name"
                  required
                  placeholder="e.g. Kirtan Desai"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full bg-white pl-8 pr-3 py-2 text-sm text-navy font-bold border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                Phone Number *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-glacier-700 pointer-events-none">
                  <FaPhone size={12} />
                </span>
                <input
                  name="phone"
                  required
                  placeholder="e.g. 98765 43210"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full bg-white pl-8 pr-3 py-2 text-sm text-navy font-bold border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                />
              </div>
            </div>

            {/* Biometric ID */}
            <div>
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                Biometric Gate ID
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-glacier-700 pointer-events-none">
                  <FaFingerprint size={13} />
                </span>
                <input
                  name="biometric_id"
                  readOnly={!isEdit}
                  placeholder="Auto"
                  value={form.biometric_id}
                  onChange={handleChange}
                  className={`w-full pl-8 pr-3 py-2 text-xs text-navy font-mono font-bold border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none ${
                    !isEdit ? 'bg-glacier-50 cursor-not-allowed' : 'bg-white'
                  }`}
                />
              </div>
              <span className="text-[10px] text-navy/60 font-semibold mt-0.5 block">
                {isEdit ? 'Assigned Gym ID number' : 'Auto-incremented from last member ID'}
              </span>
            </div>

            {/* Age & Gender */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                  Age
                </label>
                <input
                  name="age"
                  type="number"
                  min="12"
                  max="90"
                  placeholder="24"
                  value={form.age}
                  onChange={handleChange}
                  className="w-full bg-white px-3 py-2 text-sm text-navy font-bold border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                  Gender
                </label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="w-full bg-white px-2 py-2 text-xs text-navy font-bold border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            {/* Address */}
            <div className="col-span-2">
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                Address / Area (Gandevi / Navsari)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-glacier-700 pointer-events-none">
                  <FaMapMarkerAlt size={12} />
                </span>
                <input
                  name="address"
                  placeholder="e.g. Atmiya Complex Area, Gandevi"
                  value={form.address}
                  onChange={handleChange}
                  className="w-full bg-white pl-8 pr-3 py-2 text-sm text-navy border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                />
              </div>
            </div>

            {/* Email Address */}
            <div className="col-span-2">
              <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                Email Address (Optional)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-glacier-700 pointer-events-none">
                  <FaEnvelope size={12} />
                </span>
                <input
                  name="email"
                  type="email"
                  placeholder="member@gmail.com"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full bg-white pl-8 pr-3 py-2 text-sm text-navy border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                />
              </div>
            </div>

            {/* Candidate Selfie / Photo */}
            <div className="col-span-2">
              <SelfieCapture
                compact
                value={form.photo_url || ''}
                onChange={(photo) => setForm((prev) => ({ ...prev, photo_url: photo }))}
              />
            </div>
          </div>

          {/* Initial Subscription Ledger Row (Only shown when adding new member) */}
          {!isEdit && (
            <div className="pt-4 border-t-2 border-glacier-200 space-y-4">
              <div className="flex items-center gap-2">
                <span className="badge-lemon text-[10px]">INITIAL PLAN ENROLLMENT</span>
                <span className="text-xs font-heading font-bold text-navy">
                  Auto-calculates Start Date = Today (Zero manual date typing)
                </span>
              </div>

              {/* Select Initial Plan */}
              <div>
                <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                  Choose Initial Gym Plan *
                </label>
                <select
                  name="plan_id"
                  value={form.plan_id}
                  onChange={(e) => handlePlanChange(e.target.value)}
                  className="w-full bg-white border border-glacier-300 rounded-xl px-3.5 py-2.5 text-sm font-heading font-bold text-navy focus:ring-2 focus:ring-lemon outline-none"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — ₹{p.default_price} ({p.duration_days} Days)
                    </option>
                  ))}
                </select>
              </div>

              {/* Agreed Price & Initial Payment */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                    Agreed Plan Price (₹)
                  </label>
                  <input
                    name="agreed_price"
                    type="number"
                    min="0"
                    value={form.agreed_price}
                    onChange={handleChange}
                    className="w-full bg-white px-3 py-2 text-sm text-navy font-bold border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                    Amount Paid Today (₹)
                  </label>
                  <input
                    name="amount_paid"
                    type="number"
                    min="0"
                    value={form.amount_paid}
                    onChange={handleChange}
                    className="w-full bg-white px-3 py-2 text-sm text-navy font-bold border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                  />
                </div>
              </div>

              {/* Payment Mode */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                    Payment Mode
                  </label>
                  <select
                    name="payment_mode"
                    value={form.payment_mode}
                    onChange={handleChange}
                    className="w-full bg-white border border-glacier-300 rounded-xl px-3 py-2 text-xs font-bold text-navy focus:ring-2 focus:ring-lemon outline-none"
                  >
                    <option value="UPI">UPI (Google Pay / PhonePe)</option>
                    <option value="Cash">Cash (Counter)</option>
                    <option value="Card">Debit / Credit Card</option>
                    <option value="NetBanking">Net Banking</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase font-heading font-bold text-navy mb-1">
                    Notes
                  </label>
                  <input
                    name="notes"
                    placeholder="e.g. Initial registration"
                    value={form.notes}
                    onChange={handleChange}
                    className="w-full bg-white px-3 py-2 text-xs text-navy border border-glacier-300 rounded-xl focus:ring-2 focus:ring-lemon outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-glacier-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-glacier-300 text-xs font-heading font-bold text-navy uppercase hover:bg-glacier-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-lemon text-xs py-2.5 px-6 shadow-md"
            >
              {isEdit ? 'Update Profile Data' : 'Enroll & Initialize Ledger'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
