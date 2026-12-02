import { Link, useLocation } from 'react-router-dom';
import { FaShieldAlt, FaFileContract, FaArrowLeft, FaUserShield, FaCamera, FaPhoneAlt } from 'react-icons/fa';

export default function LegalPage({ defaultTab = 'privacy' }) {
  const location = useLocation();
  const isTerms = location.pathname === '/terms' || defaultTab === 'terms';

  return (
    <div className="min-h-screen pt-28 pb-20 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="btn-navy-outline text-xs py-2 px-4 bg-white"
          >
            <FaArrowLeft size={11} /> Back to Website
          </Link>

          <div className="inline-flex rounded-full bg-white p-1 border border-glacier-300 shadow-sm">
            <Link
              to="/privacy-policy"
              className={`px-4 py-1.5 rounded-full text-xs font-heading font-bold transition-all ${
                !isTerms ? 'bg-navy text-lemon shadow-sm' : 'text-navy/70 hover:text-navy'
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className={`px-4 py-1.5 rounded-full text-xs font-heading font-bold transition-all ${
                isTerms ? 'bg-navy text-lemon shadow-sm' : 'text-navy/70 hover:text-navy'
              }`}
            >
              Terms & Conditions
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-6 sm:p-10 shadow-2xl border-2 border-glacier-300 space-y-6 text-navy">
          <div className="flex items-start gap-4 pb-5 border-b border-glacier-ice">
            <div className="w-12 h-12 rounded-2xl bg-navy text-lemon flex items-center justify-center shrink-0 shadow-md">
              {isTerms ? <FaFileContract size={22} /> : <FaShieldAlt size={22} />}
            </div>
            <div>
              <span className="badge-lemon text-[10px]">
                {isTerms ? 'MEMBERSHIP & WEBSITE TERMS' : 'INDIA DPDP ACT 2023 & IT RULES COMPLIANT'}
              </span>
              <h1 className="font-heading font-black text-2xl sm:text-3xl text-navy mt-1">
                {isTerms ? 'Terms & Conditions' : 'Privacy Policy & Data Protection Notice'}
              </h1>
              <p className="text-xs text-navy/60 font-medium mt-1">
                Effective Date: December 2026 • Data Fiduciary: RB Fitness Gandevi
              </p>
            </div>
          </div>

          {!isTerms ? (
            <div className="space-y-5 text-sm text-navy/85 leading-relaxed">
              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy flex items-center gap-2">
                  <FaUserShield className="text-glacier-deep" /> 1. Identity of Data Fiduciary & Contact
                </h2>
                <p>
                  This website (<strong>rbfitness.in</strong>) and reception self-enrollment portal are operated by <strong>RB Fitness Gandevi</strong> (Founder: <strong>Priyank Patel</strong>, Head Coach: <strong>Akshat Patel</strong>), located at Atmiya Complex, Near Main Bazaar, Gandevi, Navsari, Gujarat 396360. For privacy inquiries or grievances, contact <strong>+91 91730 82488</strong>.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy flex items-center gap-2">
                  <FaCamera className="text-glacier-deep" /> 2. Personal Data & Candidate Photographs Collected
                </h2>
                <p>
                  When you register at our facility or scan our reception QR code, we collect only the information strictly necessary for gym membership administration:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
                  <li><strong>Identity & Contact Details:</strong> Full name, mobile/WhatsApp number, optional email address, age, gender, and locality/address.</li>
                  <li><strong>Candidate Selfie / Profile Photo:</strong> Captured or uploaded solely to verify member identity at the reception desk and biometric gate.</li>
                  <li><strong>Membership & Payment Records:</strong> Selected plan, tenure dates, payment mode, and optional UPI/UTR reference numbers.</li>
                  <li><strong>Consent Audit Record:</strong> Timestamp confirming your explicit affirmative consent under the Digital Personal Data Protection (DPDP) Act, 2023.</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy">
                  3. Purpose Limitation & No Third-Party Sharing
                </h2>
                <p>
                  Your personal information and photograph are used exclusively for issuing your Gym Member ID, managing biometric gate access, maintaining your renewal ledger, and sending essential WhatsApp fee/renewal notices. We never sell, rent, or share member data or photographs with third-party marketers or external AI training services.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy">
                  4. Security, EXIF Stripping & Cloud Storage
                </h2>
                <p>
                  Before any candidate photo leaves your device, sensitive camera metadata (EXIF/GPS tags) is automatically stripped and the image is compressed (WebP/JPEG) for minimal encrypted cloud storage. Admin portals are protected by authenticated JWT sessions, rate limiting, strict CORS rules, and HTTPS/TLS encryption in transit.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy">
                  5. Your Rights (Access, Correction & Erasure)
                </h2>
                <p>
                  Under applicable Indian privacy law (DPDP Act 2023), you have the right to request access to your stored record, ask for corrections to your details or photo, withdraw consent, or request complete deletion/erasure of your photograph and personal profile at the RB Fitness reception desk or by calling <strong>+91 91730 82488</strong>.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy">
                  6. Essential Browser Storage
                </h2>
                <p>
                  This site does not use third-party advertising trackers. We use essential local storage solely to remember your privacy notice acknowledgement and, for authorized staff, keep authenticated admin sessions active.
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-5 text-sm text-navy/85 leading-relaxed">
              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy">1. Membership Enrollment & Verification</h2>
                <p>
                  Reception QR self-enrollment is strictly intended for individuals joining RB Fitness at Atmiya Complex, Gandevi. Members must provide accurate contact details and an authentic current photograph/selfie for reception and biometric access verification.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy">2. Non-Transferable Access & Conduct</h2>
                <p>
                  Gym memberships and assigned Biometric IDs are personal and strictly non-transferable. Sharing gate access or impersonating another member may result in suspension of membership privileges.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy">3. Age & Guardian Consent</h2>
                <p>
                  Applicants under 18 years of age must obtain parent or legal guardian consent before enrolling or participating in strength and conditioning activities on the gym floor.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy">4. Health & Fitness Readiness</h2>
                <p>
                  Members confirm they are physically fit to engage in strength, cardio, and resistance exercise, and agree to follow coaching instructions from Head Coach Akshat Patel and gym staff regarding safe equipment usage.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="font-heading font-black text-base text-navy">5. Fees, Tenures & Renewals</h2>
                <p>
                  Membership tenures run for the exact duration of the selected plan (Monthly, Quarterly, Half-Yearly, or Annual) starting from activation. Fees settled at the counter (UPI or Cash) are logged in the append-only renewal ledger and are generally non-refundable once the tenure commences.
                </p>
              </section>
            </div>
          )}

          <div className="pt-4 border-t border-glacier-ice flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-navy/70">
            <span>RB Fitness • Atmiya Complex, Gandevi, Gujarat 396360</span>
            <a
              href="tel:+919173082488"
              className="inline-flex items-center gap-1.5 font-heading font-bold text-navy hover:text-glacier-deep"
            >
              <FaPhoneAlt size={11} /> Grievance / Support: +91 91730 82488
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
