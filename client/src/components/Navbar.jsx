import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiMenuAlt3, HiX } from 'react-icons/hi';
import { FaUserCircle, FaChevronRight, FaWhatsapp, FaPhoneAlt } from 'react-icons/fa';
import useScrollPosition from '../hooks/useScrollPosition';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Gym Floor', href: '#facilities' },
  { label: 'Leadership', href: '#team' },
  { label: 'Plans', href: '#plans' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const scrollY = useScrollPosition();
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const scrolled = scrollY > 30;

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
    } else {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    };
  }, [open]);

  const handleNav = (href) => {
    setOpen(false);
    if (href.startsWith('#')) {
      if (window.location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      } else {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm py-3 border-b border-glacier-border'
            : 'bg-transparent py-5'
        }`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 flex items-center justify-between">
          {/* Left: Official RB Fitness Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-10 sm:h-11 px-2 py-1 rounded-xl bg-black flex items-center justify-center shadow-md border border-white/15 group-hover:border-lemon/60 transition-all duration-200">
              <img
                src="/assets/logo.png"
                alt="RB Fitness Gandevi"
                className="h-full w-auto object-contain"
              />
            </div>
            <span className="font-heading font-black text-lg sm:text-xl tracking-tight text-navy uppercase">
              RB Fitness
            </span>
          </Link>

          {/* Desktop: Clean Nav Links */}
          <ul className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <button
                  onClick={() => handleNav(link.href)}
                  className="text-sm font-heading font-bold text-navy hover:text-navy/70 transition-colors tracking-tight"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>

          {/* Desktop Right: Admin Portal Link + Join Now */}
          <div className="hidden md:flex items-center gap-5">
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/admin/dashboard"
                  className="flex items-center gap-1.5 text-xs font-heading font-extrabold uppercase tracking-wider text-navy bg-white/70 px-3 py-1.5 rounded-full border border-navy/20 hover:bg-white"
                >
                  <FaUserCircle size={14} className="text-navy" />
                  Admin Portal
                </Link>
                <button
                  onClick={logout}
                  className="text-xs font-heading font-bold text-navy/70 hover:text-navy"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-heading font-bold text-navy hover:underline underline-offset-4 decoration-lemon decoration-2 transition-all"
                >
                  Admin
                </Link>
                <a
                  href="#plans"
                  onClick={(e) => { e.preventDefault(); handleNav('#plans'); }}
                  className="btn-navy-pill text-xs shadow-sm"
                >
                  Join Now
                </a>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button with comfortable 44px touch target */}
          <button
            className="md:hidden text-navy w-11 h-11 flex items-center justify-center rounded-xl bg-white/90 border border-glacier-border shadow-sm active:scale-95 transition-all focus:outline-none"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <HiMenuAlt3 size={24} />
          </button>
        </div>
      </nav>

      {/* FULL-SCREEN 100% SOLID OPAQUE MOBILE MENU (Zero Bleed-Through, Perfectly Aligned) */}
      {open && (
        <div className="fixed inset-0 z-[100] md:hidden bg-white text-navy flex flex-col justify-between overflow-y-auto animate-in fade-in duration-200">
          {/* Top Bar inside Menu */}
          <div className="px-5 py-4 border-b border-glacier-border flex items-center justify-between bg-white shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="h-10 px-2 py-1 rounded-xl bg-black flex items-center justify-center shadow-md border border-white/15">
                <img src="/assets/logo.png" alt="RB Fitness Gandevi" className="h-full w-auto object-contain" />
              </div>
              <span className="font-heading font-black text-lg tracking-tight text-navy uppercase">
                RB Fitness
              </span>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-11 h-11 rounded-xl bg-glacier-light text-navy flex items-center justify-center hover:bg-glacier active:scale-95 transition-all border border-glacier-border focus:outline-none"
              aria-label="Close menu"
            >
              <HiX size={26} />
            </button>
          </div>

          {/* Navigation Links with large, comfortable touch areas */}
          <div className="px-6 py-6 flex-1 flex flex-col justify-center space-y-2 bg-white">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                onClick={() => handleNav(link.href)}
                className="w-full text-left font-heading font-black text-2xl text-navy hover:text-glacier-deep py-3.5 px-4 rounded-2xl hover:bg-glacier-light active:bg-glacier active:scale-98 transition-all flex items-center justify-between border border-transparent hover:border-glacier-border"
              >
                <span>{link.label}</span>
                <FaChevronRight size={14} className="text-navy/30" />
              </button>
            ))}

            {/* Admin Link placed directly below Contact */}
            <Link
              to={user ? "/admin/dashboard" : "/login"}
              onClick={() => setOpen(false)}
              className="w-full text-left font-heading font-black text-2xl text-navy hover:text-glacier-deep py-3.5 px-4 rounded-2xl hover:bg-glacier-light active:bg-glacier active:scale-98 transition-all flex items-center justify-between border border-transparent hover:border-glacier-border"
            >
              <span>{user ? 'Admin Portal' : 'Admin'}</span>
              <FaChevronRight size={14} className="text-navy/30" />
            </Link>
          </div>

          {/* Bottom Action Footer */}
          <div className="px-6 py-6 bg-glacier-light/80 border-t border-glacier-border shrink-0 space-y-3">
            <a
              href="#plans"
              onClick={(e) => { e.preventDefault(); handleNav('#plans'); }}
              className="btn-lemon-pill w-full justify-center py-4 text-sm font-heading font-black shadow-lg text-center"
            >
              View Membership Plans →
            </a>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <a
                href="https://wa.me/919173082488?text=Hello%20RB%20Fitness%20Gandevi"
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-heading font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all"
              >
                <FaWhatsapp size={15} />
                <span>WhatsApp</span>
              </a>
              <a
                href="tel:+919173082488"
                className="py-3 px-3 rounded-xl bg-navy text-white font-heading font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all"
              >
                <FaPhoneAlt size={12} className="text-lemon" />
                <span>Call Gym</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
