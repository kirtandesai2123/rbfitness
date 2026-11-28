import { FaWhatsapp, FaDumbbell, FaHeartbeat, FaAward, FaUserCheck, FaCrown } from 'react-icons/fa';
import useReveal from '../hooks/useReveal';

const DEFAULT_TEAM = [
  {
    id: 1,
    name: 'Priyank Patel',
    role: 'Founder & Director',
    badge: 'Founder',
    specialization: 'Gym Vision, Operations & Member Experience',
    image_url: '/assets/priyank_patel.jpeg',
    quote: '"We built RB Fitness to give Gandevi an honest, serious lifting floor without commercial gimmicks."',
    bio: 'Founder and visionary behind RB Fitness Gandevi. Established the premier training facility at Atmiya Complex, hand-selecting Olympic barbells, calibrated machinery, and ensuring high training standards for our 670+ members.',
    highlights: [
      { icon: FaCrown, title: 'Gym Founder & Director', desc: 'Driving the standards and vision at Atmiya Complex.' },
      { icon: FaAward, title: 'Community Growth', desc: 'Built Gandevi’s most dedicated fitness community.' },
    ],
    actionText: 'Connect with Priyank →',
    whatsappMsg: 'Hello Priyank Patel, I would like to enquire about RB Fitness Gandevi facilities and membership.',
  },
  {
    id: 2,
    name: 'Akshat Patel',
    role: 'Head Trainer & Coach',
    badge: 'Head Trainer',
    specialization: 'Strength Training, Biomechanics & Body Recomposition',
    image_url: '/assets/akshat_patel.jpeg',
    quote: '"Every rep counts. We prioritize form-first biomechanics, progressive overload, and zero injuries."',
    bio: 'Head Trainer personally supervising gym floor sessions. Specializes in barbell technique, muscle hypertrophy, tailored nutritional splits for Gujarati lifters, and dedicated 1-on-1 personal mentorship.',
    highlights: [
      { icon: FaDumbbell, title: 'Form-First Biomechanics', desc: 'Zero-injury lifting technique & postural correction.' },
      { icon: FaUserCheck, title: 'Daily Floor Supervision', desc: 'Present across all morning & evening batch shifts.' },
    ],
    actionText: 'Book Coaching with Akshat →',
    whatsappMsg: 'Hello Akshat Patel, I would like to enquire about 1-on-1 Personal Training and Coaching at RB Fitness.',
  },
];

export default function TrainerCard({ trainers }) {
  const ref = useReveal();
  const list = Array.isArray(trainers) && trainers.length >= 2 ? trainers : DEFAULT_TEAM;

  return (
    <div ref={ref} className="reveal max-w-6xl mx-auto">
      <div className="grid md:grid-cols-2 gap-8 items-stretch">
        {list.map((person) => {
          const isFounder = person.name.toLowerCase().includes('priyank') || person.role?.toLowerCase().includes('founder');
          const defaultImg = isFounder ? '/assets/priyank_patel.jpeg' : '/assets/akshat_patel.jpeg';
          const imageSrc = person.image_url || defaultImg;
          const badgeText = isFounder ? 'Founder & Director' : 'Head Trainer & Coach';
          const actionText = isFounder ? 'Connect with Priyank →' : 'Book Coaching with Akshat →';
          const defaultMsg = isFounder
            ? 'Hello Priyank Patel, I would like to enquire about RB Fitness Gandevi facilities and membership.'
            : 'Hello Akshat Patel, I would like to enquire about 1-on-1 Personal Training and Coaching at RB Fitness.';
          const whatsappUrl = `https://wa.me/919173082488?text=${encodeURIComponent(person.whatsappMsg || defaultMsg)}`;

          return (
            <div
              key={person.id || person.name}
              className="card-clean rounded-[2.25rem] overflow-hidden p-6 sm:p-8 flex flex-col justify-between border-2 border-glacier-border shadow-xl hover:shadow-2xl transition-all duration-300 bg-white"
            >
              <div>
                {/* Photo Header with Signature Lemon Sun Disc */}
                <div className="relative w-full py-8 rounded-3xl overflow-hidden bg-glacier flex items-center justify-center mb-6">
                  {/* Glowing Lemon Disc behind person (Reference Motif) */}
                  <div className="w-52 h-52 sm:w-60 sm:h-60 lemon-circle-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0" />

                  {/* High-res Leader Portrait */}
                  <div className="relative z-10 w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border-4 border-white/95 shadow-2xl bg-navy-dark">
                    <img
                      src={imageSrc}
                      alt={`${person.name} — ${badgeText} at RB Fitness Gandevi`}
                      className="w-full h-full object-cover object-top hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                    />
                  </div>

                  {/* Floating Role Pill */}
                  <div className="absolute top-4 left-4 z-20">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-lemon text-navy text-xs font-heading font-extrabold uppercase tracking-wider shadow-md">
                      {isFounder ? <FaCrown size={11} /> : <FaDumbbell size={11} />}
                      {badgeText}
                    </span>
                  </div>
                </div>

                {/* Subtitle & Specialties */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-heading font-extrabold text-glacier-deep uppercase tracking-wider">
                      {person.role || badgeText}
                    </span>
                  </div>
                  <h4 className="font-heading font-black text-2xl sm:text-3xl text-navy">
                    {person.name}<span className="dot-lemon"></span>
                  </h4>
                  <p className="text-xs font-heading font-bold text-navy/60 uppercase tracking-wider mt-0.5">
                    {person.specialization}
                  </p>
                </div>

                {/* Quote */}
                <blockquote className="border-l-4 border-lemon pl-3.5 my-4 text-xs sm:text-sm italic text-navy/85 leading-relaxed font-medium">
                  {person.quote || `"${person.bio}"`}
                </blockquote>

                {/* Bio paragraph */}
                <p className="text-xs sm:text-sm text-navy/75 leading-relaxed mb-6 font-medium">
                  {person.bio}
                </p>

                {/* Highlights */}
                {person.highlights && (
                  <div className="grid sm:grid-cols-2 gap-2.5 mb-6">
                    {person.highlights.map((h, idx) => {
                      const Icon = h.icon || FaAward;
                      return (
                        <div key={idx} className="flex items-start gap-2 bg-glacier-light p-3 rounded-xl border border-glacier-ice">
                          <Icon className="text-navy shrink-0 mt-0.5" size={14} />
                          <div>
                            <h5 className="font-heading font-extrabold text-[11px] uppercase text-navy">{h.title}</h5>
                            <p className="text-[10px] text-navy/70 leading-tight font-medium mt-0.5">{h.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-glacier-ice">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-lemon-pill w-full text-xs py-3 justify-center shadow-md"
                  aria-label={`Message ${person.name} on WhatsApp`}
                >
                  <FaWhatsapp size={16} />
                  {actionText}
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
