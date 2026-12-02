import { Link } from 'react-router-dom';
import { FaInstagram, FaFacebookF, FaPhoneAlt, FaWhatsapp, FaMapMarkerAlt, FaClock } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-navy-dark text-white border-t-4 border-glacier-400">
      <div className="max-w-7xl mx-auto px-5 py-14">
        <div className="grid md:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          {/* Col 1: Brand & Identity */}
          <div className="md:col-span-2">
            <div className="inline-block p-1.5 rounded-2xl bg-black border border-white/15 mb-4 shadow-md">
              <img src="/assets/logo.png" alt="RB Fitness Gandevi" className="h-12 w-auto object-contain" loading="lazy" />
            </div>
            <p className="text-sm text-white/90 leading-relaxed max-w-md mb-6">
              Gandevi’s premier strength and fitness training facility. Founded by <strong className="text-white">Priyank Patel</strong> with dedicated training led by head coach <strong className="text-white">Akshat Patel</strong> to provide honest, results-oriented training with biomechanically calibrated equipment in Atmiya Complex.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/rbfitness__2488"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-lg bg-navy-light flex items-center justify-center text-glacier-100 hover:bg-lemon hover:text-navy transition-all duration-200 border border-white/30"
              >
                <FaInstagram size={18} />
              </a>
              <a
                href="https://www.facebook.com/rbfitness2488"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-lg bg-navy-light flex items-center justify-center text-glacier-100 hover:bg-lemon hover:text-navy transition-all duration-200 border border-white/30"
              >
                <FaFacebookF size={17} />
              </a>
              <a
                href="https://wa.me/919173082488?text=Hello%20RB%20Fitness"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 rounded-lg bg-green-600 flex items-center justify-center text-white hover:bg-green-500 transition-all duration-200 shadow-sm"
              >
                <FaWhatsapp size={19} />
              </a>
            </div>
          </div>

          {/* Col 2: Training Hours */}
          <div>
            <h4 className="font-heading font-extrabold text-white text-base uppercase tracking-wider mb-4 flex items-center gap-2">
              <FaClock className="text-lemon" /> Daily Timings
            </h4>
            <div className="space-y-2.5 text-xs text-white/90">
              <div className="bg-navy p-3 rounded-lg border border-white/20">
                <span className="block font-heading font-bold text-white uppercase">Morning Batch</span>
                <span className="text-lemon font-bold text-sm">5:30 AM – 10:30 AM</span>
              </div>
              <div className="bg-navy p-3 rounded-lg border border-white/20">
                <span className="block font-heading font-bold text-white uppercase">Evening Batch</span>
                <span className="text-lemon font-bold text-sm">4:00 PM – 9:00 PM</span>
              </div>
              <div className="text-[11px] text-white/80 pt-1">
                <span className="text-lemon font-bold">Sunday:</span> OFF (Rest & Muscle Recovery)
              </div>
            </div>
          </div>

          {/* Col 3: Direct Address & Contact */}
          <div>
            <h4 className="font-heading font-extrabold text-white text-base uppercase tracking-wider mb-4 flex items-center gap-2">
              <FaMapMarkerAlt className="text-lemon" /> Location
            </h4>
            <address className="not-italic text-xs text-white/90 leading-relaxed space-y-2">
              <p className="font-semibold text-white">Atmiya Complex, Near Main Bazaar</p>
              <p className="text-white/85">Gandevi, Navsari District</p>
              <p className="text-white/85">Gujarat, India — 396360</p>
              <div className="pt-2">
                <a
                  href="tel:+919173082488"
                  className="inline-flex items-center gap-2 text-lemon font-heading font-bold text-sm hover:underline"
                >
                  <FaPhoneAlt size={12} /> +91 91730 82488
                </a>
              </div>
            </address>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/80">
          <p>© {new Date().getFullYear()} RB Fitness Gandevi. All rights reserved.</p>
          <div className="flex items-center gap-4 text-white/75 font-medium">
            <Link to="/privacy-policy" className="hover:text-lemon underline-offset-4 hover:underline transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-lemon underline-offset-4 hover:underline transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
          <p className="font-heading font-semibold text-lemon">
            Founder &amp; Director: Priyank Patel • Head Coach: Akshat Patel
          </p>
        </div>
      </div>
    </footer>
  );
}
