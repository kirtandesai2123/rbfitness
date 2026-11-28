import { Link } from 'react-router-dom';
import { FaDumbbell, FaArrowLeft, FaPhoneAlt, FaMapMarkerAlt } from 'react-icons/fa';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen pt-32 pb-20 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] flex flex-col items-center justify-center px-4">
      <div className="max-w-lg w-full bg-white rounded-3xl p-8 sm:p-12 shadow-2xl border-4 border-navy text-center space-y-6">
        <div className="w-20 h-20 rounded-2xl bg-navy text-lemon flex items-center justify-center mx-auto text-3xl shadow-xl border-2 border-lemon">
          <FaDumbbell className="transform -rotate-45" />
        </div>

        <div>
          <span className="badge-lemon mb-2">Error 404 • Page Not Found</span>
          <h1 className="font-heading font-black text-4xl sm:text-5xl text-navy mt-1">
            Wrong Floor<span className="dot-lemon"></span>
          </h1>
          <p className="text-sm text-navy/70 mt-2 font-medium leading-relaxed">
            The page or barbell you are looking for has been racked away, moved, or does not exist.
          </p>
        </div>

        <div className="bg-glacier-light p-4 rounded-2xl border border-glacier-ice text-left text-xs text-navy/80 space-y-1.5 font-medium">
          <div className="flex items-center gap-2 font-heading font-bold text-navy">
            <FaMapMarkerAlt className="text-glacier-deep shrink-0" />
            <span>RB Fitness Gym Gandevi</span>
          </div>
          <p>Atmiya Complex, Near Main Bazar, Gandevi, Gujarat</p>
          <p className="text-[11px] text-navy/60">
            Founder: <strong>Priyank Patel</strong> • Coach: <strong>Akshat Patel</strong> (+91 91730 82488)
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="btn-navy-pill text-xs py-3.5 px-6 justify-center shadow-md font-heading font-bold"
          >
            <FaArrowLeft size={12} /> Return to Homepage
          </Link>
          <a
            href="https://wa.me/919173082488?text=Hello%20RB%20Fitness"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-lemon-pill text-xs py-3.5 px-6 justify-center shadow-md font-heading font-bold"
          >
            <FaPhoneAlt size={12} /> Contact Us
          </a>
        </div>
      </div>
    </div>
  );
}
