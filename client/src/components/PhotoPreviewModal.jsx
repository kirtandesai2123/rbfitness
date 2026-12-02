import { useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import { FaUser } from 'react-icons/fa';

/**
 * Displays a consistent member profile avatar thumbnail alongside their ID badge.
 * Clicking the avatar enlarges the photo when one exists.
 */
export function MemberProfileCell({ member, onEnlarge }) {
  const displayId = member.biometric_id || `#${member.id}`;
  const initials = (member.name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap">
      {member.photo_url ? (
        <button
          type="button"
          onClick={() =>
            onEnlarge?.({
              name: member.name,
              url: member.photo_url,
              id: displayId,
              phone: member.phone,
            })
          }
          className="w-10 h-10 rounded-full overflow-hidden border-2 border-lemon shadow-sm shrink-0 hover:scale-110 transition-transform cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-lemon"
          title={`Click to enlarge ${member.name}'s photo`}
        >
          <img
            src={member.photo_url}
            alt={member.name}
            className="w-full h-full object-cover"
          />
        </button>
      ) : (
        <div
          className="w-10 h-10 rounded-full bg-glacier-100 border-2 border-glacier-300 text-navy/70 flex items-center justify-center font-heading font-extrabold text-xs shrink-0"
          title="No profile photo uploaded"
        >
          {initials || <FaUser size={13} />}
        </div>
      )}

      <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-navy text-lemon shadow-sm">
        {displayId}
      </span>
    </div>
  );
}

/**
 * Lightbox modal to enlarge a member's profile photo on click.
 */
export default function PhotoPreviewModal({ photo, onClose }) {
  useEffect(() => {
    if (!photo) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photo, onClose]);

  if (!photo) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-navy-dark/85 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl p-4 sm:p-5 max-w-sm w-full shadow-2xl border-2 border-lemon text-center space-y-3 relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-navy/90 text-white hover:bg-lemon hover:text-navy flex items-center justify-center shadow-md transition-colors z-10"
          aria-label="Close photo preview"
        >
          <HiX size={18} />
        </button>

        <img
          src={photo.url}
          alt={photo.name}
          className="w-full aspect-square object-cover rounded-2xl border border-glacier-200 bg-glacier-50"
        />

        <div>
          <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-navy text-lemon">
            ID: {photo.id}
          </span>
          <h4 className="font-heading font-black text-lg text-navy mt-1.5">{photo.name}</h4>
          {photo.phone && (
            <p className="text-xs text-navy/60 font-medium">{photo.phone}</p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn-navy-pill w-full justify-center text-xs py-2.5"
        >
          Close Preview
        </button>
      </div>
    </div>
  );
}
