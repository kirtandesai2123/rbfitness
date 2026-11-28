import { FaExpand } from 'react-icons/fa';

export default function FacilityCard({ facility, onEnlarge }) {
  const imageUrl = facility.image_url || '/assets/about_us.jpg';

  return (
    <div
      onClick={() => onEnlarge && onEnlarge(imageUrl)}
      className="group relative overflow-hidden rounded-2xl h-44 xs:h-52 sm:h-80 md:h-96 border-2 border-glacier-300 shadow-md bg-navy-dark cursor-pointer transition-all duration-300 hover:shadow-2xl hover:border-navy hover:-translate-y-1.5 active:scale-95"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEnlarge && onEnlarge(imageUrl);
        }
      }}
      aria-label="Click to enlarge gym floor picture"
    >
      {/* Clean high-resolution photography without text overlays */}
      <img
        src={imageUrl}
        alt="RB Fitness Gym Floor Equipment Gandevi"
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
        loading="lazy"
      />

      {/* Subtle hover icon indicating it can be enlarged */}
      <div className="absolute inset-0 bg-navy/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
        <span className="bg-navy/90 text-lemon px-4 py-2 rounded-full text-xs font-heading font-black uppercase tracking-wider flex items-center gap-2 shadow-xl border border-lemon/40 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
          <FaExpand size={13} /> Click to Enlarge
        </span>
      </div>
    </div>
  );
}
