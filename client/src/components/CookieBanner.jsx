import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt } from 'react-icons/fa';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('rb_cookie_consent');
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('rb_cookie_consent', 'true');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <>
      <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-40 bg-navy/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-2xl border border-lemon/40 animate-in slide-in-from-bottom-5">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-lemon text-navy flex items-center justify-center shrink-0 mt-0.5 font-black text-sm">
            <FaShieldAlt />
          </div>
          <div className="flex-1 text-xs">
            <p className="font-heading font-extrabold text-white mb-0.5">Privacy & Essential Storage</p>
            <p className="text-white/80 leading-relaxed font-medium">
              RB Fitness uses local storage to maintain session tokens and Biometric ID verification in Gandevi.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-3">
              <button
                onClick={handleAccept}
                className="px-3.5 py-1.5 rounded-lg bg-lemon text-navy text-[11px] font-heading font-black uppercase tracking-wider hover:bg-yellow-300 transition-colors shadow-sm"
              >
                Accept &amp; Continue
              </button>
              <Link
                to="/privacy-policy"
                onClick={handleAccept}
                className="text-[11px] text-white/80 hover:text-lemon underline font-medium"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                onClick={handleAccept}
                className="text-[11px] text-white/80 hover:text-lemon underline font-medium"
              >
                Terms
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy Policy Modal */}
      {showPrivacy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/85 backdrop-blur-md p-4 animate-in fade-in"
          onClick={() => setShowPrivacy(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full text-navy shadow-2xl border-2 border-glacier-300 space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-glacier-ice">
              <h3 className="font-heading font-black text-xl text-navy">RB Fitness Privacy Policy</h3>
              <button
                onClick={() => setShowPrivacy(false)}
                className="text-navy/60 hover:text-navy text-sm font-bold"
              >
                ✕ Close
              </button>
            </div>
            <div className="text-xs text-navy/80 space-y-3 leading-relaxed font-medium">
              <p>
                <strong>1. Data Collection:</strong> We collect member names, phone numbers, and optional locality solely for gym membership tracking, biometric gate identification, and WhatsApp fee renewal reminders.
              </p>
              <p>
                <strong>2. Data Usage:</strong> Your phone number is used exclusively by Coaches Akshat Patel and Priyank Patel to deliver training updates and membership renewal notices.
              </p>
              <p>
                <strong>3. No Third-Party Sharing:</strong> RB Fitness Gandevi never sells, rents, or shares lifter data with any third-party advertisers.
              </p>
              <p>
                <strong>4. Location:</strong> Atmiya Complex, Near Main Bazar, Gandevi, Gujarat. Contact: +91 91730 82488.
              </p>
            </div>
            <div className="pt-2">
              <button
                onClick={() => setShowPrivacy(false)}
                className="btn-navy-pill w-full text-xs py-2.5 justify-center"
              >
                I Understand
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
