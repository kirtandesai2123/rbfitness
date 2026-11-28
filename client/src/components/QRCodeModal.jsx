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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border-2 border-glacier-300 overflow-hidden my-6">
        {/* Header */}
        <div className="bg-navy px-6 py-5 text-white flex items-center justify-between border-b border-white/10 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lemon flex items-center justify-center text-navy font-black shadow-md">
              <HiQrcode size={22} />
            </div>
            <div>
              <span className="badge-lemon text-[10px]">Reception Desk Display</span>
              <h2 className="font-heading font-black text-xl text-white">
                Official RB Fitness QR Standee
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-lemon transition-colors p-1"
            aria-label="Close modal"
          >
            <HiX size={24} />
          </button>
        </div>

        {/* Printable Standee Area */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Acrylic Counter Standee Sheet (What gym members see) */}
          <div
            id="reception-standee"
            className="rounded-[2.5rem] bg-gradient-to-b from-[#0F1B2F] via-[#152542] to-[#0F1B2F] p-8 sm:p-10 text-center text-white shadow-2xl border-4 border-navy relative overflow-hidden flex flex-col items-center justify-between"
          >
            {/* Ambient Lemon & Glacier Subtle Background Accents */}
            <div className="w-96 h-96 rounded-full bg-glacier-500/15 blur-3xl absolute -top-20 -left-20 pointer-events-none" />
            <div className="w-96 h-96 rounded-full bg-lemon/15 blur-3xl absolute -bottom-20 -right-20 pointer-events-none" />

            {/* Top Brand & Title */}
            <div className="relative z-10 w-full mb-6">
              <div className="flex items-center justify-center gap-3 mb-3">
                <div className="p-1.5 rounded-2xl bg-black border border-white/20 shadow-lg">
                  <img
                    src="/assets/logo.png"
                    alt="RB Fitness Logo"
                    className="h-12 w-auto object-contain"
                  />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full border border-lemon shadow-sm mb-2.5">
                <span className="w-2 h-2 rounded-full bg-lemon animate-ping" />
                <span className="font-heading font-black text-[11px] uppercase tracking-wider text-lemon">
                  Self-Registration Counter • 30 Seconds
                </span>
              </div>

              <h1 className="font-heading font-black text-3xl sm:text-4xl text-white tracking-tight uppercase">
                Scan To Join & Get Gym ID<span className="text-lemon">.</span>
              </h1>
              <p className="text-xs sm:text-sm text-glacier-100 font-medium max-w-sm mx-auto mt-1.5">
                Atmiya Complex, Gandevi • Instant Member Registration
              </p>
            </div>

            {/* High-Resolution Perfectly Centered Crisp QR Box */}
            <div className="relative z-10 p-5 sm:p-6 bg-white rounded-3xl shadow-2xl border-4 border-lemon my-2 flex flex-col items-center">
              <QRCodeSVG
                value={qrEnrollUrl}
                size={230}
                level="H"
                includeMargin={true}
                fgColor="#0F1B2F"
                bgColor="#FFFFFF"
                imageSettings={{
                  src: '/assets/fevicon.png',
                  x: undefined,
                  y: undefined,
                  height: 44,
                  width: 44,
                  excavate: true,
                }}
              />
              <span className="inline-flex items-center gap-1.5 mt-3 text-[11px] font-heading font-black uppercase tracking-wider text-navy bg-lemon px-4 py-1 rounded-full shadow-sm">
                <FaCamera size={12} /> Scan with Camera, GPay or Paytm
              </span>
            </div>

            {/* 3 Step Aligned Badges */}
            <div className="relative z-10 grid grid-cols-3 gap-3 w-full mt-7 pt-5 border-t border-white/15 text-left">
              <div className="bg-navy/80 backdrop-blur-md p-3 rounded-2xl border border-white/10 text-center">
                <div className="w-6 h-6 rounded-lg bg-lemon text-navy flex items-center justify-center font-heading font-black text-xs mx-auto mb-1.5">
                  1
                </div>
                <span className="text-white font-heading font-bold text-xs block">Scan QR</span>
                <p className="text-[10px] text-white/70 leading-tight mt-0.5">Point camera to open form</p>
              </div>

              <div className="bg-navy/80 backdrop-blur-md p-3 rounded-2xl border border-white/10 text-center">
                <div className="w-6 h-6 rounded-lg bg-lemon text-navy flex items-center justify-center font-heading font-black text-xs mx-auto mb-1.5">
                  2
                </div>
                <span className="text-white font-heading font-bold text-xs block">Fill Details</span>
                <p className="text-[10px] text-white/70 leading-tight mt-0.5">Enter Name & Phone</p>
              </div>

              <div className="bg-navy/80 backdrop-blur-md p-3 rounded-2xl border border-white/10 text-center">
                <div className="w-6 h-6 rounded-lg bg-lemon text-navy flex items-center justify-center font-heading font-black text-xs mx-auto mb-1.5">
                  3
                </div>
                <span className="text-white font-heading font-bold text-xs block">Get Gym ID</span>
                <p className="text-[10px] text-white/70 leading-tight mt-0.5">Show ID at reception desk</p>
              </div>
            </div>

            {/* Bottom Leadership & Address Signoff */}
            <div className="relative z-10 mt-6 pt-4 border-t border-white/15 w-full flex flex-col sm:flex-row items-center justify-between text-[11px] font-medium text-white/80 gap-2">
              <div className="flex items-center gap-1.5 text-left">
                <FaMapMarkerAlt className="text-lemon shrink-0" size={13} />
                <span>Atmiya Complex, Near Main Bazar, Gandevi</span>
              </div>
              <div>
                Founder: <strong className="text-white font-bold">Priyank Patel</strong> • Coach: <strong className="text-white font-bold">Akshat Patel</strong>
              </div>
            </div>
          </div>

          {/* Action Toolbar (Hidden when printing) */}
          <div className="space-y-4 print:hidden">
            {/* Host Configuration */}
            <div className="bg-glacier-50 p-4 rounded-2xl border border-glacier-300">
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
                  <HiDeviceMobile size={13} /> 📱 Phone Scannable WiFi IP ({lanHost.replace(/^https?:\/\//, '')})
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
                  💻 Laptop Localhost ({window.location.host})
                </button>
              </div>
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <a
                href={qrEnrollUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-navy-outline text-xs py-2.5 px-4 bg-white"
              >
                <HiExternalLink size={14} /> Test Form in Tab
              </a>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyLink}
                  className="btn-navy-outline text-xs py-2.5 px-4 bg-white"
                >
                  {copied ? <HiCheck size={14} className="text-green-600" /> : <HiClipboardCopy size={14} />}
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
                <button
                  onClick={handlePrint}
                  className="btn-lemon-pill text-xs py-2.5 px-5 shadow-md"
                >
                  <HiPrinter size={15} /> Print Standee Placard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
