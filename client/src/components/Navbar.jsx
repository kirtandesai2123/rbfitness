import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiMenuAlt3, HiX } from 'react-icons/hi';
import { FaDumbbell, FaUserCircle, FaChevronRight } from 'react-icons/fa';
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

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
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
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md shadow-sm py-3 border-b border-glacier-border'
          : 'bg-transparent py-5'
      }`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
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

        {/* Center: Clean Nav Links in Deep Navy */}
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

        {/* Right: Admin Portal Link + Join Now */}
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
          className="md:hidden text-navy w-11 h-11 flex items-center justify-center rounded-xl hover:bg-glacier active:scale-95 transition-all focus:outline-none"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <HiX size={26} /> : <HiMenuAlt3 size={26} />}
        </button>
      </div>

      {/* Mobile Drawer Backdrop & Menu */}
      {open && (
        <>
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed top-full left-0 right-0 z-50 md:hidden bg-white/98 backdrop-blur-2xl border-b border-glacier-border px-6 py-6 shadow-2xl animate-in slide-in-from-top-3 max-h-[85vh] overflow-y-auto">
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.label}
                  onClick={() => handleNav(link.href)}
                  className="w-full text-left font-heading font-extrabold text-base text-navy hover:text-glacier-deep py-3 px-3 rounded-xl hover:bg-glacier active:scale-98 transition-all flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <FaChevronRight size={12} className="text-navy/40" />
                </button>
              ))}
              <div className="pt-4 mt-2 border-t border-glacier-ice flex items-center justify-between gap-3">
                {user ? (
                  <>
                    <Link
                      to="/admin/dashboard"
                      className="font-heading font-bold text-sm text-navy px-3 py-2 rounded-xl bg-glacier-light"
                      onClick={() => setOpen(false)}
                    >
                      Admin Portal
                    </Link>
                    <button
                      onClick={() => { logout(); setOpen(false); }}
                      className="text-xs text-navy/70 font-bold px-3 py-2"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="font-heading font-bold text-sm text-navy px-3 py-2"
                      onClick={() => setOpen(false)}
                    >
                      Admin Login
                    </Link>
                    <a
                      href="#plans"
                      onClick={(e) => { e.preventDefault(); handleNav('#plans'); }}
                      className="btn-navy-pill text-xs py-2.5 px-5 shadow-sm"
                    >
                      Join Now →
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
