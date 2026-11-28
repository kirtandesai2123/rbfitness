import { useState, useEffect } from 'react';
import { FaPhoneAlt, FaWhatsapp, FaMapMarkerAlt, FaClock, FaCheck, FaArrowRight, FaDumbbell } from 'react-icons/fa';
import { getFacilities, getTrainers, getPlans, getGallery } from '../api/public';
import PlanCard from '../components/PlanCard';
import FacilityCard from '../components/FacilityCard';
import TrainerCard from '../components/TrainerCard';
import useReveal from '../hooks/useReveal';

const DEFAULT_FACILITIES = [
  { id: 1, title: 'Olympic Free Weights Floor', description: 'Heavy dumbbells up to 50kg, Olympic barbells, flat and incline bench stations.', image_url: '/assets/weight.jpeg' },
  { id: 2, title: 'Cardio Blast Deck', description: 'Commercial grade treadmills, spin bikes, and cross-trainers for stamina and fat loss.', image_url: '/assets/machine_cardio.jpeg' },
  { id: 3, title: 'Biomechanic Cable Systems', description: 'Precision multi-angle cable crossovers, lat pulldowns, and compound stations.', image_url: '/assets/machine2.jpeg' },
  { id: 4, title: 'Heavy Compound & Leg Power', description: 'Heavy-duty power racks, squat cages, leg press, and hack squat machinery.', image_url: '/assets/about_us.jpg' },
];

const DEFAULT_LEADERSHIP = [
  {
    id: 1,
    name: 'Priyank Patel',
    role: 'Founder & Director',
    specialization: 'Gym Leadership, Facility Vision & Operations',
    image_url: '/assets/priyank_patel.jpeg',
    bio: 'Founder and visionary behind RB Fitness Gandevi. Built the premier strength training destination at Atmiya Complex to deliver uncompromising lifting standards, honest guidance, and top-tier equipment.',
    phone: '+91 91730 82488',
  },
  {
    id: 2,
    name: 'Akshat Patel',
    role: 'Head Trainer & Coach',
    specialization: 'Strength Training, Form Biomechanics & Recomposition',
    image_url: '/assets/akshat_patel.jpeg',
    bio: 'Head Trainer leading daily floor workouts and 1-on-1 personal coaching. Passionate about form-first lifting, progressive overload, tailored nutrition splits, and zero-injury training in Gandevi.',
    phone: '+91 91730 82488',
  },
];

const DEFAULT_PLANS = [
  {
    category: 'Gym Membership',
    slug: 'gym',
    plans: [
      { id: 1, name: '1 Month Membership', duration_days: 30, price: 1000, features: ['Full Gym Access (Mon–Sat)', 'Morning & Evening Shift Access', 'Locker & Changing Amenities', 'Workout Routine Support'] },
      { id: 2, name: '3 Months (Quarterly)', duration_days: 90, price: 2400, features: ['Save ₹600 on Quarterly Pack', 'Full Equipment & Cardio Floor', 'Diet Consultation Included', 'Progress Tracking with Coach Akshat'] },
      { id: 3, name: '6 Months (Half-Yearly)', duration_days: 180, price: 4500, features: ['Save ₹1,500 on 6-Month Plan', 'Complete Body Conditioning Blueprint', 'Routine Split Personalization', 'Free Freeze Option (up to 10 days)'] },
      { id: 4, name: '12 Months (Annual Elite)', duration_days: 365, price: 9000, features: ['Best Value (Just ₹750 / Month)', '365 Days Unrestricted Access', 'Complete Nutrition Blueprint', 'Exclusive Member Benefits'] },
    ],
  },
  {
    category: '1-on-1 Coaching with Akshat',
    slug: 'pt',
    plans: [
      { id: 5, name: 'Personal Coaching by Akshat Patel', duration_days: 30, price: 5000, features: ['Direct 1-on-1 Daily Coaching with Akshat', 'Form Correction & Zero-Injury Posture Focus', 'Custom Macro & Calorie Meal Plan', 'Weekly Body Stat Check-ins'] },
    ],
  },
];

export default function HomePage() {
  const [facilities, setFacilities] = useState(DEFAULT_FACILITIES);
  const [leadership, setLeadership] = useState(DEFAULT_LEADERSHIP);
  const [planCategories, setPlanCategories] = useState(DEFAULT_PLANS);
  const [activeTab, setActiveTab] = useState(0);
  const [enlargedPhoto, setEnlargedPhoto] = useState(null);

  // Contact Form
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  const aboutRef = useReveal();
  const contactRef = useReveal();

  useEffect(() => {
    // Dynamic 4-Photo Gym Floor Gallery
    getGallery()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) setFacilities(res.data);
      })
      .catch(() => {
        getFacilities()
          .then((res) => {
            if (Array.isArray(res.data) && res.data.length > 0) setFacilities(res.data);
          })
          .catch(() => {});
      });

    getTrainers()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setLeadership(res.data);
        }
      })
      .catch(() => {});

    getPlans()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) setPlanCategories(res.data);
      })
      .catch(() => {});
  }, []);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const phone = '919173082488';
    const text = `Hello RB Fitness Gandevi,\n\nName: ${contactName}\nPhone: ${contactPhone}\nMessage: ${contactMessage}`;
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const currentPlans = planCategories[activeTab]?.plans || [];

  return (
    <div className="relative overflow-x-hidden pb-16 md:pb-0">
      {/* ============================================================== */}
      {/* HERO SECTION — DIRECTLY CRAFTED FROM REFERENCE IMAGE           */}
      {/* ============================================================== */}
      <section
        id="hero"
        className="relative bg-glacier pt-28 pb-20 sm:pt-32 sm:pb-24 md:pt-40 md:pb-36 overflow-hidden select-none"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Content (7 cols) */}
            <div className="lg:col-span-7">
              {/* Massive Display Title */}
              <h1 className="font-heading font-black text-5xl sm:text-7xl md:text-8xl lg:text-[6.5rem] leading-[0.95] sm:leading-[0.92] text-navy tracking-tight mb-6 sm:mb-8">
                Raw<br />
                strength<span className="dot-lemon"></span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg md:text-xl text-navy/90 font-medium max-w-lg leading-relaxed mb-8 sm:mb-10">
                Gandevi’s premier training floor at Atmiya Complex. Founded by <strong>Priyank Patel</strong>, powered by dedicated head coach <strong>Akshat Patel</strong>. 670+ members strong, zero gimmicks.
              </p>

              {/* CTA Action Row: Glowing Lemon Pill + Deep Navy Link */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6">
                <a href="#plans" className="btn-lemon-pill justify-center text-center py-4 sm:py-3.5">
                  Join the gym →
                </a>
                <a href="#team" className="btn-text-link text-center py-2 sm:py-0">
                  Meet our team
                </a>
              </div>
            </div>

            {/* Right Visual: Athlete with Glowing Lemon Sun Circle */}
            <div className="lg:col-span-5 relative flex items-center justify-center mt-4 lg:mt-0">
              <div className="relative w-full max-w-[380px] sm:max-w-[420px] aspect-[4/5] flex items-center justify-center">
                {/* The Signature Glowing Lemon Circle behind Athlete */}
                <div className="w-60 h-60 xs:w-72 xs:h-72 sm:w-88 sm:h-88 md:w-[380px] md:h-[380px] lg:w-[420px] lg:h-[420px] lemon-circle-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0" />

                {/* Coach Akshat Patel Athlete Picture Spotlight */}
                <div className="relative z-10 w-[260px] xs:w-[280px] sm:w-[320px] md:w-[340px] aspect-[4/5] rounded-[2.25rem] sm:rounded-[2.75rem] overflow-hidden border-4 border-white/95 shadow-2xl bg-navy-dark">
                  <img
                    src="/assets/akshat_patel.jpeg"
                    alt="Head Coach Akshat Patel at RB Fitness"
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                  />
                  {/* Subtle lower gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/25 to-transparent" />

                  {/* Coach Badge Pill overlay */}
                  <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 p-3 sm:p-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-glacier-border shadow-lg flex items-center justify-between">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-full bg-lemon text-[9px] sm:text-[10px] font-heading font-black uppercase text-navy tracking-wider shadow-sm">
                        Head Coach & Trainer
                      </span>
                      <h4 className="font-heading font-black text-sm sm:text-lg text-navy mt-0.5 sm:mt-1" style={{ color: '#0F1B2F' }}>
                        Akshat Patel
                      </h4>
                      <p className="text-[10px] sm:text-[11px] font-heading font-bold text-navy/80" style={{ color: '#1B2C47' }}>
                        Strength & Form Specialist
                      </p>
                    </div>
                    <a
                      href="https://wa.me/919173082488?text=Hello%20Akshat%20Patel"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-lemon flex items-center justify-center text-navy shadow-md hover:scale-105 active:scale-95 transition-transform shrink-0"
                      aria-label="Direct message Akshat on WhatsApp"
                    >
                      <FaWhatsapp size={18} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* BOTTOM ORGANIC SHELF WITH STATUS PILLS (EXACT REFERENCE SHAPE) */}
        {/* ============================================================== */}
        <div className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none">
          <svg
            viewBox="0 0 1440 100"
            fill="none"
            className="w-full h-16 sm:h-24 object-cover"
            preserveAspectRatio="none"
          >
            <path
              d="M0,50 C320,95 720,15 1440,65 L1440,100 L0,100 Z"
              fill="#F4FAFD"
            />
          </svg>
        </div>
      </section>

      {/* Status Bar sitting on the Snow-White curve shelf */}
      <div className="max-w-7xl mx-auto px-5 sm:px-6 -mt-8 sm:-mt-10 relative z-30 mb-12 sm:mb-16">
        <div className="inline-flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 bg-white/95 backdrop-blur-md p-3 sm:p-2 rounded-2xl sm:rounded-full border border-glacier-border shadow-md w-full sm:w-auto">
          {/* Lemon Pill */}
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-lemon text-xs font-heading font-extrabold uppercase tracking-wider text-navy shadow-sm shrink-0">
            <span className="w-2 h-2 rounded-full bg-navy animate-ping" />
            670+ Active Lifters
          </span>
          {/* Status info */}
          <span className="text-xs sm:text-sm font-heading font-bold text-navy px-1 sm:px-3">
            Daily Shifts: Morning <strong>5:30 AM – 10:30 AM</strong> &nbsp;•&nbsp; Evening <strong>4:00 PM – 9:00 PM</strong>
          </span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* ABOUT SECTION — HONEST LOCAL GYM IDENTITY                      */}
      {/* ============================================================== */}
      <section id="about" className="py-20 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div ref={aboutRef} className="reveal max-w-3xl mb-16">
            <span className="inline-block text-xs font-heading font-extrabold uppercase tracking-widest text-glacier-deep mb-2">
              Atmiya Complex • Gandevi
            </span>
            <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-navy leading-[1.05]">
              Built for raw grit<span className="dot-lemon"></span>
            </h2>
            <p className="mt-6 text-base sm:text-lg text-navy/80 leading-relaxed font-medium">
              RB Fitness was founded by <strong>Priyank Patel</strong> with head coach <strong>Akshat Patel</strong> to give Gandevi and Navsari a serious, dedicated fitness space without commercial gimmicks. Here, you train with heavy Olympic barbells, calibrated cable systems, and genuine coach supervision.
            </p>
          </div>

          {/* 3 Pillar Cards */}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card-clean p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-heading font-extrabold text-glacier-deep uppercase tracking-wider block mb-2">
                  Pillar 01
                </span>
                <h3 className="font-heading font-extrabold text-2xl text-navy mb-3">
                  Olympic Free Weights
                </h3>
                <p className="text-sm text-navy/70 leading-relaxed">
                  Heavy dumbbell rack up to 50kg, Olympic power bars, flat and incline benches for heavy, progressive overload lifting.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-glacier-ice">
                <span className="text-xs font-heading font-bold text-navy">
                  Calibrated for serious muscle growth
                </span>
              </div>
            </div>

            <div className="card-clean p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-heading font-extrabold text-glacier-deep uppercase tracking-wider block mb-2">
                  Pillar 02
                </span>
                <h3 className="font-heading font-extrabold text-2xl text-navy mb-3">
                  Coach In Your Corner
                </h3>
                <p className="text-sm text-navy/70 leading-relaxed">
                  Head coach Akshat Patel personally monitors floor biomechanics, corrects posture, and tailors realistic local nutrition plans.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-glacier-ice">
                <span className="text-xs font-heading font-bold text-navy">
                  100% Zero-Injury Philosophy
                </span>
              </div>
            </div>

            <div className="card-clean p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-heading font-extrabold text-glacier-deep uppercase tracking-wider block mb-2">
                  Pillar 03
                </span>
                <h3 className="font-heading font-extrabold text-2xl text-navy mb-3">
                  Dual Shift Timings
                </h3>
                <p className="text-sm text-navy/70 leading-relaxed">
                  Morning batches (5:30 AM – 10:30 AM) and evening shifts (4:00 PM – 9:00 PM) tailored for local schedules. Sunday rest day.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-glacier-ice">
                <span className="text-xs font-heading font-bold text-navy">
                  6 Days / Week Floor Access
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* GYM FLOOR FACILITIES — SCRAPED IMAGES                          */}
      {/* ============================================================== */}
      <section id="facilities" className="py-20 bg-glacier-light/60 border-y border-glacier-ice">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14">
            <div>
              <span className="text-xs font-heading font-extrabold uppercase tracking-widest text-glacier-deep block mb-2">
                The Equipment
              </span>
              <h2 className="font-heading font-black text-4xl sm:text-5xl text-navy">
                The gym floor<span className="dot-lemon"></span>
              </h2>
            </div>
            <p className="text-sm text-navy/70 max-w-md mt-4 md:mt-0 font-medium">
              Real machines situated inside Atmiya Complex. Clean, ventilated, and maintained daily for maximum performance.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {facilities.slice(0, 4).map((facility) => (
              <FacilityCard
                key={facility.id || facility.slot}
                facility={facility}
                onEnlarge={(url) => setEnlargedPhoto(url)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* MEET THE TEAM — PRIYANK PATEL (FOUNDER) & AKSHAT (HEAD COACH) */}
      {/* ============================================================== */}
      <section id="team" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block px-3 py-1 rounded-full bg-lemon text-navy text-xs font-heading font-extrabold uppercase tracking-wider mb-3">
              Leadership & Training
            </span>
            <h2 className="font-heading font-black text-4xl sm:text-5xl text-navy">
              Meet the team<span className="dot-lemon"></span>
            </h2>
            <p className="text-sm sm:text-base text-navy/70 mt-2 font-medium">
              Founded by <strong>Priyank Patel</strong> and powered by head coach <strong>Akshat Patel</strong>. Personal guidance, genuine dedication.
            </p>
          </div>

          <TrainerCard trainers={leadership} />
        </div>
      </section>

      {/* ============================================================== */}
      {/* MEMBERSHIP PLANS                                               */}
      {/* ============================================================== */}
      <section id="plans" className="py-24 bg-glacier-light/50 border-y border-glacier-ice">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-heading font-extrabold uppercase tracking-widest text-glacier-deep block mb-2">
              Straightforward Pricing
            </span>
            <h2 className="font-heading font-black text-4xl sm:text-5xl text-navy">
              Membership plans<span className="dot-lemon"></span>
            </h2>
            <p className="text-sm sm:text-base text-navy/70 mt-2 font-medium">
              No hidden admission fees or lock-ins. Flexible options with direct WhatsApp enrollment.
            </p>

            {/* Category Switcher Tabs */}
            {planCategories.length > 1 && (
              <div className="inline-flex rounded-full bg-white p-1.5 shadow-sm border border-glacier-border mt-6">
                {planCategories.map((cat, idx) => (
                  <button
                    key={cat.slug || idx}
                    onClick={() => setActiveTab(idx)}
                    className={`px-6 py-2.5 rounded-full text-xs font-heading font-extrabold uppercase transition-all duration-200 ${
                      activeTab === idx
                        ? 'bg-navy text-lemon shadow-sm'
                        : 'text-navy/70 hover:text-navy'
                    }`}
                  >
                    {cat.category}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {currentPlans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isPopular={plan.duration_days === 90 || plan.duration_days === 365}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* CONTACT & LOCATION — GOOGLE MAPS EMBED & FORM                  */}
      {/* ============================================================== */}
      <section id="contact" className="py-24 relative bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div ref={contactRef} className="reveal text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-lemon text-navy text-xs font-heading font-extrabold uppercase tracking-wider mb-3">
              Visit Or Call Us
            </span>
            <h2 className="font-heading font-black text-4xl sm:text-5xl text-navy">
              Get in touch<span className="dot-lemon"></span>
            </h2>
            <p className="text-sm sm:text-base text-navy/70 mt-2 font-medium">
              Located conveniently in Gandevi. Message directly on WhatsApp or visit our gym floor.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Direct Message Form (5 cols) */}
            <div className="lg:col-span-5 card-clean p-8 border-2 border-glacier-border shadow-lg">
              <h3 className="font-heading font-extrabold text-2xl text-navy mb-2">
                Send a Message
              </h3>
              <p className="text-xs text-navy/70 mb-6 font-medium">
                Submitting this form immediately opens a WhatsApp conversation with RB Fitness reception.
              </p>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kirtan Desai"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full bg-glacier-light/30 border border-glacier-border rounded-xl px-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                    Contact Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 98765 43210"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full bg-glacier-light/30 border border-glacier-border rounded-xl px-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                    Inquiry / Training Goal *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Ask about monthly membership, personal training with Akshat, or batch timings..."
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full bg-glacier-light/30 border border-glacier-border rounded-xl px-4 py-3 text-sm text-navy focus:ring-2 focus:ring-lemon focus:border-navy outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-lemon-pill w-full justify-center text-xs py-3.5 shadow-md mt-2"
                >
                  <FaWhatsapp size={18} />
                  Send to WhatsApp (+91 91730 82488)
                </button>
              </form>
            </div>

            {/* Address, Hours & Map (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Location Card */}
                <div className="bg-navy p-6 rounded-2xl text-white shadow-md border border-white/10">
                  <div className="w-9 h-9 rounded-lg bg-lemon flex items-center justify-center text-navy font-bold mb-3 shadow-sm">
                    <FaMapMarkerAlt size={16} />
                  </div>
                  <h4 className="font-heading font-extrabold text-base uppercase text-white mb-1.5">
                    Gym Location
                  </h4>
                  <p className="text-xs text-white/90 leading-relaxed font-medium">
                    Atmiya Complex, Near Main Bazar,<br />
                    Gandevi, Navsari District,<br />
                    Gujarat, India — 396360
                  </p>
                  <span className="inline-block mt-3 text-xs font-bold text-lemon">
                    Founder: Priyank Patel • Head Coach: Akshat Patel
                  </span>
                </div>

                {/* Timings Card */}
                <div className="bg-navy p-6 rounded-2xl text-white shadow-md border border-white/10">
                  <div className="w-9 h-9 rounded-lg bg-lemon flex items-center justify-center text-navy font-bold mb-3 shadow-sm">
                    <FaClock size={16} />
                  </div>
                  <h4 className="font-heading font-extrabold text-base uppercase text-white mb-1.5">
                    Daily Hours
                  </h4>
                  <div className="space-y-1.5 text-xs text-white/90 font-medium">
                    <p className="flex justify-between">
                      <span className="font-bold text-white">Morning:</span>
                      <span className="text-lemon font-bold text-sm">5:30 AM – 10:30 AM</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="font-bold text-white">Evening:</span>
                      <span className="text-lemon font-bold text-sm">4:00 PM – 9:00 PM</span>
                    </p>
                    <p className="flex justify-between text-white/80 pt-1.5 border-t border-white/15">
                      <span className="text-white font-semibold">Sunday:</span>
                      <span className="text-red-400 font-bold">OFF (Rest Day)</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Embedded Google Maps coordinates */}
              <div className="h-64 sm:h-80 rounded-3xl overflow-hidden border-2 border-glacier-border shadow-xl bg-navy-dark">
                <iframe
                  title="RB Fitness Gym Gandevi Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3729.31029557831!2d72.99385637635147!3d20.819172794942055!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be0f31d4d10f019%3A0x2929a64c20ebbecd!2sRBFitness!5e0!3m2!1sen!2sin!4v1774346954690!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Mobile Quick Contact Bar (1-tap WhatsApp, Call & Plans for mobile users) */}
      <div className="md:hidden fixed bottom-3 left-3 right-3 z-40 animate-in slide-in-from-bottom-3 duration-300">
        <div className="bg-navy/95 backdrop-blur-xl border border-white/20 rounded-2xl p-1.5 shadow-2xl flex items-center justify-between gap-1.5 text-white">
          <a
            href="tel:+919173082488"
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-xs font-heading font-bold text-white"
            aria-label="Call RB Fitness Reception"
          >
            <FaPhoneAlt size={12} className="text-lemon" />
            <span>Call</span>
          </a>
          <a
            href="https://wa.me/919173082488?text=Hello%20RB%20Fitness%20Gandevi"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-[1.3] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-green-600 hover:bg-green-500 active:scale-95 transition-all text-xs font-heading font-black text-white shadow-md"
            aria-label="Chat on WhatsApp"
          >
            <FaWhatsapp size={15} />
            <span>WhatsApp</span>
          </a>
          <a
            href="#plans"
            className="flex-1 flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-lemon hover:bg-lemon/90 active:scale-95 transition-all text-navy text-xs font-heading font-black shadow-md"
            aria-label="View Membership Plans"
          >
            <span>Plans →</span>
          </a>
        </div>
      </div>

      {/* Enlarged Photo Lightbox Modal */}
      {enlargedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/90 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => setEnlargedPhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-w-5xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl border-4 border-navy bg-black flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={enlargedPhoto}
              alt="Enlarged RB Fitness Gym Floor"
              className="w-full h-full max-h-[85vh] object-contain rounded-2xl"
            />
            <button
              onClick={() => setEnlargedPhoto(null)}
              className="absolute top-4 right-4 bg-navy text-lemon px-4 py-2 rounded-full text-xs font-heading font-black uppercase tracking-wider shadow-xl border border-lemon hover:bg-navy-dark transition-all"
              aria-label="Close enlarged photo"
            >
              ✕ Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
