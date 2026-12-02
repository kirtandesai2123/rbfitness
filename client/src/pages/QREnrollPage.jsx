import { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { getQREnrollConfig, submitQREnroll } from '../api/public';
import {
  FaQrcode,
  FaShieldAlt,
  FaCheckCircle,
  FaFingerprint,
  FaWhatsapp,
  FaCalendarAlt,
  FaRupeeSign,
  FaUserCheck,
  FaArrowRight,
  FaLock,
  FaDumbbell,
  FaMapMarkerAlt,
  FaCheck
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import SelfieCapture from '../components/SelfieCapture';

export default function QREnrollPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [loadingConfig, setLoadingConfig] = useState(true);
  const [config, setConfig] = useState(null);
  const [authError, setAuthError] = useState(null);

  // Form State (Optimized for instantaneous counter self-enrollment)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    age: '24',
    gender: 'male',
    address: 'Gandevi, Navsari',
    photo_url: '',
    consent_accepted: false,
    plan_id: 2, // Default to popular Quarterly pack
    payment_mode: 'UPI',
    utr_ref: '',
    emergency_phone: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [enrolledResult, setEnrolledResult] = useState(null);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (!token) {
      setAuthError('QR Code Verification Required. This self-enrollment portal is only accessible by scanning the physical QR standee at the RB Fitness reception counter in Atmiya Complex, Gandevi.');
      setLoadingConfig(false);
      return;
    }

    getQREnrollConfig(token)
      .then((res) => {
        setConfig(res.data);
        if (res.data.plans && res.data.plans.length > 0) {
          // Default to 3-month plan if available, or first plan
          const defaultPlan = res.data.plans.find((p) => p.duration_days === 90) || res.data.plans[0];
          setFormData((prev) => ({ ...prev, plan_id: defaultPlan.id }));
        }
      })
      .catch((err) => {
        setAuthError(err.response?.data?.error || 'Invalid or expired QR Code. Please scan the official reception desk QR placard.');
      })
      .finally(() => {
        setLoadingConfig(false);
      });
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let finalVal = value;
    if (name === 'phone') {
      finalVal = value.replace(/[^0-9]/g, '').slice(0, 10);
    }
    setFormData((prev) => ({ ...prev, [name]: finalVal }));
    if (formError) setFormError(null);
  };

  const handleSelectPlan = (planId) => {
    setFormData((prev) => ({ ...prev, plan_id: planId }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = formData.name ? formData.name.trim() : '';
    if (!trimmedName || trimmedName.length < 2) {
      const msg = 'Please enter your full name (minimum 2 letters)';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    const cleanPhone = formData.phone ? formData.phone.replace(/[^0-9]/g, '') : '';
    if (cleanPhone.length < 10) {
      const msg = 'Please enter a valid 10-digit mobile number for WhatsApp updates';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!formData.photo_url) {
      const msg = 'Please capture or upload a candidate selfie photo before completing registration';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!formData.consent_accepted) {
      const msg = 'Please read and accept the Privacy Policy & Data Consent notice before submitting';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        name: trimmedName,
        phone: cleanPhone,
        age: parseInt(formData.age, 10) || 24,
        address: formData.address ? formData.address.trim() : 'Gandevi, Navsari',
        plan_id: parseInt(formData.plan_id, 10) || 1,
        token: token || 'rb-desk-gandevi-2026',
      };

      const res = await submitQREnroll(payload);
      const data = res.data;
      setEnrolledResult(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast.success(`Welcome to RB Fitness, ${data.name || trimmedName}!`);
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to submit registration. Please verify your details.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const plans = config?.plans || [];
  const selectedPlan = plans.find((p) => String(p.id) === String(formData.plan_id)) || plans[0];

  // -------------------------------------------------------------------
  // 1. LOADING SCREEN
  // -------------------------------------------------------------------
  if (loadingConfig) {
    return (
      <div className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] flex flex-col items-center justify-center px-4">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 border-4 border-navy border-t-lemon rounded-full animate-spin mx-auto shadow-lg" />
          <h2 className="font-heading font-black text-xl text-navy">Verifying Reception QR Code...</h2>
          <p className="text-xs text-navy/70 font-medium">Validating Atmiya Complex Desk Token</p>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------
  // 2. UNAUTHORIZED / NON-QR ACCESS GATEKEEPER
  // -------------------------------------------------------------------
  if (authError || !config) {
    return (
      <div className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 shadow-2xl border-2 border-glacier-300 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-navy text-lemon flex items-center justify-center mx-auto shadow-lg">
            <FaLock size={26} />
          </div>

          <div>
            <span className="badge-lemon mb-2">QR Code Gate Protected</span>
            <h1 className="font-heading font-black text-2xl text-navy mt-1">
              Reception QR Verification Required
            </h1>
            <p className="text-xs sm:text-sm text-navy/80 mt-3 leading-relaxed font-medium">
              {authError}
            </p>
          </div>

          <div className="bg-glacier-light p-4 rounded-2xl border border-glacier-ice text-left space-y-2 text-xs text-navy/80 font-medium">
            <div className="flex items-center gap-2 font-heading font-bold text-navy">
              <FaMapMarkerAlt className="text-glacier-deep shrink-0" />
              <span>RB Fitness Reception Desk</span>
            </div>
            <p>Atmiya Complex, Near Main Bazar, Gandevi, Gujarat</p>
            <p className="text-[11px] text-navy/60">
              Founder: <strong>Priyank Patel</strong> • Head Coach: <strong>Akshat Patel</strong> (+91 91730 82488)
            </p>
          </div>

          <div className="pt-2">
            <Link to="/" className="btn-navy-pill w-full text-xs py-3 justify-center">
              Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------
  // 3. SUCCESS SCREEN - CLEAN NUMERIC ID ONLY (NO CLUTTER, NO PREFIX/SUFFIX)
  // -------------------------------------------------------------------
  if (enrolledResult) {
    const rawId = enrolledResult.id || enrolledResult.member_id || enrolledResult.biometric_id || '1';
    // Strictly strip any prefix or suffix: plain number only
    const pureNumericId = String(rawId).replace(/[^0-9]/g, '');

    return (
      <div className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 shadow-2xl border-4 border-navy text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
          <div className="flex flex-col items-center gap-3">
            <div className="p-1.5 rounded-2xl bg-black border border-white/15 shadow-md">
              <img src="/assets/logo.png" alt="RB Fitness" className="h-12 w-auto object-contain mx-auto" />
            </div>
            {(enrolledResult.photo_url || formData.photo_url) ? (
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-lemon shadow-lg mt-1 relative">
                <img
                  src={enrolledResult.photo_url || formData.photo_url}
                  alt={enrolledResult.name || formData.name}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-2xl shadow-inner mt-1">
                <FaCheckCircle />
              </div>
            )}
          </div>

          <div>
            <span className="badge-lemon mb-2">Registration Successful</span>
            <h1 className="font-heading font-black text-2xl sm:text-3xl text-navy mt-1">
              Welcome, {enrolledResult.name || formData.name}!
            </h1>
            <p className="text-xs text-navy/70 mt-1 font-medium">
              Your details are recorded directly in the RB Fitness registry.
            </p>
          </div>

          {/* Plain ID Number Box (No prefix, no suffix) */}
          <div className="bg-navy rounded-2xl p-6 text-white text-center shadow-xl border-2 border-lemon">
            <span className="text-xs uppercase font-heading font-black text-lemon tracking-widest block mb-1">
              Your Gym Member ID
            </span>
            <div className="text-6xl sm:text-7xl font-mono font-black text-white tracking-wider my-2">
              {pureNumericId}
            </div>
            <p className="text-[11px] text-white/80 font-medium mt-2">
              Please tell or show this ID number to Coach Akshat or Priyank at the reception desk.
            </p>
          </div>

          <div className="pt-2">
            <Link
              to="/"
              className="btn-navy-pill w-full text-xs py-3.5 justify-center shadow-md font-heading font-bold"
            >
              Done & Return to Homepage
            </Link>
          </div>

          {/* Trademark Watermark requested by client */}
          <div className="pt-3 border-t border-glacier-ice/80 text-center">
            <p className="text-[11px] font-heading font-semibold text-navy/45 tracking-wider uppercase">
              developed by kkdesaii ™
            </p>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------
  // 4. MAIN SELF-ENROLLMENT FORM
  // -------------------------------------------------------------------
  return (
    <div className="min-h-screen pt-28 pb-20 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] px-4 md:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Verification Pill Header */}
        <div className="text-center mb-8">
          <div className="inline-block p-1.5 rounded-2xl bg-black border border-white/15 mb-3 shadow-md mx-auto">
            <img src="/assets/logo.png" alt="RB Fitness" className="h-12 w-auto object-contain mx-auto" />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-navy text-lemon text-xs font-heading font-black uppercase tracking-wider shadow-md mb-3 border border-lemon">
              <FaQrcode size={13} />
              Verified Reception Desk Standee • Gandevi
            </div>
          </div>
          <h1 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-navy tracking-tight">
            Gym Member Self-Enrollment<span className="dot-lemon"></span>
          </h1>
          <p className="text-xs sm:text-sm text-navy/80 mt-2 font-medium max-w-lg mx-auto">
            Fill your details once below. Your profile, plan tenure, and Biometric ID will be activated instantly in the RB Fitness system.
          </p>
        </div>

        {/* Form Container */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-[2.5rem] p-6 sm:p-10 shadow-2xl border-2 border-glacier-300 space-y-8"
        >
          {/* Prominent On-Screen Error Banner */}
          {formError && (
            <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-400 text-red-900 text-sm font-semibold flex items-start gap-3 shadow-sm">
              <span className="text-xl leading-none">⚠️</span>
              <div>
                <strong className="block font-heading font-black">Registration Notice</strong>
                <span>{formError}</span>
              </div>
            </div>
          )}

          {/* SECTION 1: PERSONAL INFORMATION */}
          <div>
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-glacier-ice">
              <span className="w-6 h-6 rounded-lg bg-navy text-lemon flex items-center justify-center text-xs font-black">
                1
              </span>
              <h2 className="font-heading font-black text-lg text-navy">Personal Details</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Kirtan Desai"
                  className="w-full bg-glacier-light/40 border border-glacier-border rounded-xl px-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none font-medium"
                />
              </div>

              {/* WhatsApp Mobile Number */}
              <div>
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  WhatsApp Mobile Number *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-navy/60 font-bold text-xs pointer-events-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="98765 43210"
                    maxLength={10}
                    className="w-full bg-glacier-light/40 border border-glacier-border rounded-xl pl-12 pr-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none font-medium"
                  />
                </div>
                <p className="text-[10px] text-navy/60 mt-1 font-medium">Used for Biometric Gate & WhatsApp fee renewal notices</p>
              </div>

              {/* Email Address (Optional) */}
              <div>
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  Email Address <span className="text-navy/50 normal-case">(Optional)</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@gmail.com"
                  className="w-full bg-glacier-light/40 border border-glacier-border rounded-xl px-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none font-medium"
                />
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  Age <span className="text-navy/50 normal-case">(Default: 24)</span>
                </label>
                <input
                  type="number"
                  min="12"
                  max="85"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="24"
                  className="w-full bg-glacier-light/40 border border-glacier-border rounded-xl px-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none font-medium"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  Gender *
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full bg-glacier-light/40 border border-glacier-border rounded-xl px-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none font-medium"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Residential Locality / Address */}
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  Locality / Address <span className="text-navy/50 normal-case">(Gandevi / Navsari)</span>
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Gandevi, Navsari"
                  className="w-full bg-glacier-light/40 border border-glacier-border rounded-xl px-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none font-medium"
                />
              </div>

              {/* Candidate Selfie / Picture */}
              <div className="sm:col-span-2 pt-1">
                <SelfieCapture
                  required
                  value={formData.photo_url}
                  onChange={(photo) => {
                    setFormData((prev) => ({ ...prev, photo_url: photo }));
                    if (formError) setFormError(null);
                  }}
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: CHOOSE MEMBERSHIP PLAN */}
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-glacier-ice">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-navy text-lemon flex items-center justify-center text-xs font-black">
                  2
                </span>
                <h2 className="font-heading font-black text-lg text-navy">Select Gym Plan</h2>
              </div>
              <span className="text-xs text-navy/60 font-bold uppercase">
                {selectedPlan ? `Selected: ₹${selectedPlan.default_price || selectedPlan.price}` : ''}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              {plans.map((plan) => {
                const isSelected = String(plan.id) === String(formData.plan_id);
                const isPopular = plan.duration_days === 90;
                const price = plan.default_price || plan.price;

                return (
                  <div
                    key={plan.id}
                    onClick={() => handleSelectPlan(plan.id)}
                    className={`cursor-pointer rounded-2xl p-4 sm:p-5 transition-all duration-200 border-2 relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-navy bg-glacier-light/90 shadow-lg scale-[1.01] ring-2 ring-lemon'
                        : 'border-glacier-border bg-white hover:border-glacier hover:shadow-md'
                    }`}
                  >
                    {isPopular && (
                      <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-lemon text-navy text-[10px] font-heading font-black uppercase tracking-wider shadow-sm">
                        Popular Choice
                      </span>
                    )}

                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h4 className="font-heading font-black text-base text-navy">{plan.name}</h4>
                          <span className="text-[11px] font-bold text-glacier-deep">
                            {plan.duration_days} Days Access
                          </span>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                            isSelected
                              ? 'bg-navy border-navy text-lemon'
                              : 'border-glacier-border bg-white'
                          }`}
                        >
                          {isSelected && <FaCheck size={9} />}
                        </span>
                      </div>

                      <div className="my-2">
                        <span className="font-heading font-black text-2xl text-navy">₹{price}</span>
                        <span className="text-[11px] text-navy/60 font-bold ml-1">
                          / {plan.duration_days <= 30 ? 'month' : `${plan.duration_days} days`}
                        </span>
                      </div>

                      {plan.description && (
                        <p className="text-[11px] text-navy/70 leading-relaxed font-medium">
                          {plan.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 mt-3 border-t border-glacier-ice/60 flex items-center justify-between text-[11px] font-bold">
                      <span className="text-navy">Biometric Gate Sync:</span>
                      <span className="text-green-700">Immediate</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 3: PAYMENT AT COUNTER */}
          <div>
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-glacier-ice">
              <span className="w-6 h-6 rounded-lg bg-navy text-lemon flex items-center justify-center text-xs font-black">
                3
              </span>
              <h2 className="font-heading font-black text-lg text-navy">Payment Details (Counter)</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Payment Mode Selection */}
              <div>
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  Payment Mode *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, payment_mode: 'UPI' }))}
                    className={`py-3 px-3 rounded-xl text-xs font-heading font-bold uppercase transition-all flex items-center justify-center gap-1.5 border-2 ${
                      formData.payment_mode === 'UPI'
                        ? 'border-navy bg-navy text-lemon shadow-sm'
                        : 'border-glacier-border bg-glacier-light/30 text-navy hover:bg-glacier-light'
                    }`}
                  >
                    UPI / GPay / QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, payment_mode: 'Cash' }))}
                    className={`py-3 px-3 rounded-xl text-xs font-heading font-bold uppercase transition-all flex items-center justify-center gap-1.5 border-2 ${
                      formData.payment_mode === 'Cash'
                        ? 'border-navy bg-navy text-lemon shadow-sm'
                        : 'border-glacier-border bg-glacier-light/30 text-navy hover:bg-glacier-light'
                    }`}
                  >
                    Cash at Counter
                  </button>
                </div>
              </div>

              {/* UTR / Transaction Ref */}
              <div>
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  UPI Reference / UTR No. <span className="text-navy/50 normal-case">(Optional)</span>
                </label>
                <input
                  type="text"
                  name="utr_ref"
                  value={formData.utr_ref}
                  onChange={handleChange}
                  placeholder="e.g. 432109876543 (if paid online)"
                  className="w-full bg-glacier-light/40 border border-glacier-border rounded-xl px-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none font-medium"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: DPDP ACT 2023 CONSENT & LEGAL NOTICE */}
          <div className="p-4 sm:p-5 rounded-2xl bg-glacier-light/60 border border-glacier-border space-y-2.5">
            {Number(formData.age) > 0 && Number(formData.age) < 18 && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold">
                Under-18 Notice: Guardian / parent consent is required for members under 18 years of age.
              </div>
            )}
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.consent_accepted}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, consent_accepted: e.target.checked }));
                  if (formError) setFormError(null);
                }}
                className="mt-0.5 w-5 h-5 rounded border-2 border-navy text-navy focus:ring-lemon shrink-0 accent-navy cursor-pointer"
              />
              <span className="text-xs text-navy/85 leading-relaxed font-medium">
                I consent to <strong>RB Fitness Gandevi</strong> collecting and storing my personal details and compressed selfie photograph solely for gym membership verification, biometric gate access, and WhatsApp fee renewal reminders, in accordance with the{' '}
                <Link to="/privacy-policy" target="_blank" className="text-glacier-deep font-bold underline hover:text-navy">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link to="/terms" target="_blank" className="text-glacier-deep font-bold underline hover:text-navy">
                  Terms &amp; Conditions
                </Link>
                .
              </span>
            </label>
          </div>

          {/* Prominent Error Banner Before Submit */}
          {formError && (
            <div className="p-3.5 rounded-2xl bg-red-100 border-2 border-red-400 text-red-900 text-xs font-bold text-center">
              ⚠️ {formError}
            </div>
          )}

          {/* TOTAL & SUBMIT BUTTON */}
          <div className="pt-6 border-t border-glacier-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase font-bold text-navy/60 block">Total Due Amount</span>
              <span className="font-heading font-black text-3xl text-navy">
                ₹{selectedPlan ? selectedPlan.default_price || selectedPlan.price : 1000}
              </span>
              <span className="text-[11px] text-green-700 font-bold block mt-0.5">
                ● Auto-logged into append-only renewal ledger
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-lemon-pill w-full sm:w-auto text-xs sm:text-sm py-4 px-8 justify-center shadow-xl hover:scale-105 active:scale-95 transition-all"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin mr-2" />
                  Generating Gym Member ID...
                </>
              ) : (
                <>
                  <FaFingerprint size={16} /> Complete & Get Gym ID →
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-[10px] font-heading font-semibold text-navy/40 tracking-wider uppercase">
            developed by kkdesaii ™
          </p>
        </div>
      </div>
    </div>
  );
}
