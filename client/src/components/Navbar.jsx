import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiMenuAlt3, HiX } from 'react-icons/hi';
import { FaDumbbell, FaUserCircle } from 'react-icons/fa';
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

        {/* Mobile Hamburger */}
        <button
          className="md:hidden text-navy p-1.5"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <HiX size={26} /> : <HiMenuAlt3 size={26} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden bg-white/98 backdrop-blur-xl border-b border-glacier-border px-6 py-6 shadow-xl animate-in slide-in-from-top-3">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                onClick={() => handleNav(link.href)}
                className="text-left font-heading font-extrabold text-lg text-navy hover:text-glacier-deep py-1"
              >
                {link.label}
              </button>
            ))}
            <div className="pt-4 border-t border-glacier-ice flex items-center justify-between">
              {user ? (
                <>
                  <Link
                    to="/admin/dashboard"
                    className="font-heading font-bold text-sm text-navy"
                    onClick={() => setOpen(false)}
                  >
                    Open Admin Portal
                  </Link>
                  <button
                    onClick={() => { logout(); setOpen(false); }}
                    className="text-xs text-navy/60 font-bold"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="font-heading font-bold text-sm text-navy"
                    onClick={() => setOpen(false)}
                  >
                    Log in
                  </Link>
                  <a
                    href="#plans"
                    onClick={(e) => { e.preventDefault(); handleNav('#plans'); }}
                    className="btn-navy-pill text-xs"
                  >
                    Join Now
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
