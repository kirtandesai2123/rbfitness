import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { HiX, HiPrinter, HiClipboardCopy, HiCheck, HiExternalLink, HiQrcode, HiDeviceMobile } from 'react-icons/hi';
import { FaDumbbell, FaCheckCircle, FaCamera, FaIdCard, FaMapMarkerAlt } from 'react-icons/fa';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function QRCodeModal({ onClose }) {
  // If running on localhost, default to the phone-accessible Wi-Fi IP so phone scanning works out of the box!
  const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const fallbackLan = isLocalhost ? 'http://192.168.31.232:5173' : window.location.origin;

  const [customHost, setCustomHost] = useState(fallbackLan);
  const [lanHost, setLanHost] = useState(fallbackLan);
  const [copied, setCopied] = useState(false);

  const qrToken = 'rb-desk-gandevi-2026';
  const qrEnrollUrl = `${customHost.replace(/\/$/, '')}/scan-join?token=${qrToken}`;

  useEffect(() => {
    API.get('/network-info')
      .then((res) => {
        if (res.data?.client_url) {
          setLanHost(res.data.client_url);
          if (isLocalhost) {
            setCustomHost(res.data.client_url);
          }
        }
      })
      .catch(() => {});
  }, [isLocalhost]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(qrEnrollUrl);
    setCopied(true);
    toast.success('Reception QR link copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-navy-dark/85 backdrop-blur-md p-3 sm:p-6 print:p-0 print:bg-white"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border-2 border-glacier-300 flex flex-col max-h-[92vh] overflow-hidden print:max-h-none print:border-0 print:shadow-none print:overflow-visible"
      >
        {/* Sticky Header (always visible, never pushed off-screen) */}
        <div className="shrink-0 bg-navy px-5 sm:px-6 py-4 text-white flex items-center justify-between gap-3 border-b border-white/10 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-lemon flex items-center justify-center text-navy font-black shadow-md shrink-0">
              <HiQrcode size={22} />
            </div>
            <div className="min-w-0">
              <span className="badge-lemon text-[10px]">Reception Desk Display</span>
              <h2 className="font-heading font-black text-lg sm:text-xl text-white truncate">
                Official RB Fitness QR Standee
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-lemon text-white hover:text-navy font-heading font-extrabold text-xs uppercase transition-all border border-white/20 shrink-0 cursor-pointer"
            aria-label="Close modal"
          >
            <HiX size={18} />
            <span>Close</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 print:p-0 print:overflow-visible">
          {/* Acrylic Counter Standee Sheet (What gym members see) */}
          <div
            id="reception-standee"
            className="w-full rounded-[2rem] bg-gradient-to-b from-[#0F1B2F] via-[#152542] to-[#0F1B2F] p-6 sm:p-8 text-center text-white shadow-2xl border-4 border-navy relative overflow-hidden flex flex-col items-center justify-between"
          >
            {/* Ambient Lemon & Glacier Subtle Background Accents */}
            <div className="w-80 h-80 rounded-full bg-glacier-500/15 blur-3xl absolute -top-20 -left-20 pointer-events-none" />
            <div className="w-80 h-80 rounded-full bg-lemon/15 blur-3xl absolute -bottom-20 -right-20 pointer-events-none" />

            {/* Top Brand & Title */}
            <div className="relative z-10 w-full mb-5">
              <div className="flex items-center justify-center gap-3 mb-3">
                <div className="p-1.5 rounded-2xl bg-black border border-white/20 shadow-lg">
                  <img
                    src="/assets/logo.png"
                    alt="RB Fitness Logo"
                    className="h-11 w-auto object-contain"
                  />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 bg-white/10 px-3.5 py-1 rounded-full border border-lemon shadow-sm mb-2">
                <span className="w-2 h-2 rounded-full bg-lemon animate-ping" />
                <span className="font-heading font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-lemon">
                  Self-Registration Counter • 30 Seconds
                </span>
              </div>

              <h1 className="font-heading font-black text-2xl sm:text-3xl text-white tracking-tight uppercase">
                Scan To Join & Get Gym ID<span className="text-lemon">.</span>
              </h1>
              <p className="text-xs sm:text-sm text-glacier-100 font-medium max-w-sm mx-auto mt-1">
                Atmiya Complex, Gandevi • Instant Member Registration
              </p>
            </div>

            {/* High-Resolution Perfectly Centered Crisp QR Box */}
            <div className="relative z-10 p-4 sm:p-5 bg-white rounded-3xl shadow-2xl border-4 border-lemon my-1 flex flex-col items-center">
              <QRCodeSVG
                value={qrEnrollUrl}
                size={210}
                level="H"
                includeMargin={true}
                fgColor="#0F1B2F"
                bgColor="#FFFFFF"
                imageSettings={{
                  src: '/assets/fevicon.png',
                  x: undefined,
                  y: undefined,
                  height: 40,
                  width: 40,
                  excavate: true,
                }}
              />
              <span className="inline-flex items-center gap-1.5 mt-2.5 text-[11px] font-heading font-black uppercase tracking-wider text-navy bg-lemon px-3.5 py-1 rounded-full shadow-sm">
                <FaCamera size={12} /> Scan with Camera, GPay or Paytm
              </span>
            </div>

            {/* 3 Step Aligned Badges */}
            <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-3 w-full mt-6 pt-4 border-t border-white/15">
              <div className="bg-navy/80 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-white/10 text-center">
                <div className="w-6 h-6 rounded-lg bg-lemon text-navy flex items-center justify-center font-heading font-black text-xs mx-auto mb-1">
                  1
                </div>
                <span className="text-white font-heading font-bold text-xs block">Scan QR</span>
                <p className="text-[10px] text-white/70 leading-tight mt-0.5">Point camera to open form</p>
              </div>

              <div className="bg-navy/80 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-white/10 text-center">
                <div className="w-6 h-6 rounded-lg bg-lemon text-navy flex items-center justify-center font-heading font-black text-xs mx-auto mb-1">
                  2
                </div>
                <span className="text-white font-heading font-bold text-xs block">Fill & Selfie</span>
                <p className="text-[10px] text-white/70 leading-tight mt-0.5">Enter details & photo</p>
              </div>

              <div className="bg-navy/80 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-white/10 text-center">
                <div className="w-6 h-6 rounded-lg bg-lemon text-navy flex items-center justify-center font-heading font-black text-xs mx-auto mb-1">
                  3
                </div>
                <span className="text-white font-heading font-bold text-xs block">Get Gym ID</span>
                <p className="text-[10px] text-white/70 leading-tight mt-0.5">Show ID at reception desk</p>
              </div>
            </div>

            {/* Bottom Leadership & Address Signoff */}
            <div className="relative z-10 mt-5 pt-3.5 border-t border-white/15 w-full flex flex-col sm:flex-row items-center justify-between text-[11px] font-medium text-white/80 gap-1.5 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-1.5">
                <FaMapMarkerAlt className="text-lemon shrink-0" size={12} />
                <span>Atmiya Complex, Near Main Bazar, Gandevi</span>
              </div>
              <div>
                Founder: <strong className="text-white font-bold">Priyank Patel</strong> • Coach: <strong className="text-white font-bold">Akshat Patel</strong>
              </div>
            </div>
          </div>

          {/* Host Configuration (Hidden when printing) */}
          <div className="bg-glacier-50 p-4 rounded-2xl border border-glacier-300 print:hidden">
            <label className="block text-xs font-heading font-extrabold uppercase text-navy mb-1.5">
              Target Device Host / Base URL
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={customHost}
                onChange={(e) => setCustomHost(e.target.value)}
                placeholder="e.g. http://192.168.31.232:5173"
                className="flex-1 bg-white border border-glacier-300 rounded-xl px-3 py-2 text-xs font-mono text-navy focus:ring-2 focus:ring-lemon outline-none"
              />
              <button
                type="button"
                onClick={() => setCustomHost(window.location.origin)}
                className="px-3 py-2 rounded-xl bg-white border border-glacier-300 text-xs font-heading font-bold text-navy hover:bg-glacier-100"
              >
                Reset
              </button>
            </div>

            {/* Quick One-Click Switch Buttons */}
            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => setCustomHost(lanHost)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-heading font-extrabold uppercase transition-all flex items-center gap-1.5 border ${
                  customHost === lanHost
                    ? 'bg-navy text-lemon border-navy shadow-sm'
                    : 'bg-white border-glacier-300 text-navy/80 hover:bg-glacier-100'
                }`}
              >
                <HiDeviceMobile size={13} /> Phone Scannable WiFi IP ({lanHost.replace(/^https?:\/\//, '')})
              </button>
              <button
                type="button"
                onClick={() => setCustomHost(window.location.origin)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-heading font-extrabold uppercase transition-all flex items-center gap-1.5 border ${
                  customHost === window.location.origin
                    ? 'bg-navy text-lemon border-navy shadow-sm'
                    : 'bg-white border-glacier-300 text-navy/80 hover:bg-glacier-100'
                }`}
              >
                Laptop Localhost ({window.location.host})
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action Toolbar (always accessible, includes Close button) */}
        <div className="shrink-0 bg-glacier-50 px-5 sm:px-6 py-4 border-t border-glacier-200 flex flex-wrap items-center justify-between gap-2.5 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={qrEnrollUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-navy-outline text-xs py-2 px-3.5 bg-white"
            >
              <HiExternalLink size={14} /> Test Form
            </a>
            <button
              type="button"
              onClick={handleCopyLink}
              className="btn-navy-outline text-xs py-2 px-3.5 bg-white"
            >
              {copied ? <HiCheck size={14} className="text-green-600" /> : <HiClipboardCopy size={14} />}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="btn-lemon-pill text-xs py-2 px-4 shadow-md"
            >
              <HiPrinter size={15} /> Print Standee
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-navy text-white hover:bg-navy-light font-heading font-bold text-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
