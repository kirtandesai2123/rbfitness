import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdminGallery, updateAdminGallerySlot } from '../../api/admin';
import { FaImage, FaUpload, FaCheck, FaArrowLeft, FaDatabase, FaEye, FaSyncAlt } from 'react-icons/fa';
import toast from 'react-hot-toast';

const AVAILABLE_PRESET_IMAGES = [
  { label: 'Gym Machine & Strength Floor', url: '/assets/machine2.jpeg' },
  { label: 'Cardio & Conditioning Arena', url: '/assets/machine_cardio.jpeg' },
  { label: 'Heavy Dumbbells & Free Weights', url: '/assets/weight.jpeg' },
  { label: 'Full Gym Floor Panorama', url: '/assets/about_us.jpg' },
  { label: 'Head Coach Training Floor', url: '/assets/TRAINER.JPEG' },
  { label: 'Akshat Patel (Trainer)', url: '/assets/akshat_patel.jpeg' },
  { label: 'Priyank Patel (Founder)', url: '/assets/priyank_patel.jpeg' },
];

export default function GalleryManagerPage() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(1);
  const [slotUrl, setSlotUrl] = useState('');
  const [slotTitle, setSlotTitle] = useState('');
  const [updating, setUpdating] = useState(false);
  const [previewEnlarged, setPreviewEnlarged] = useState(null);

  const loadGallery = async () => {
    try {
      setLoading(true);
      const res = await getAdminGallery();
      if (Array.isArray(res.data) && res.data.length > 0) {
        setGallery(res.data);
        const current = res.data.find((item) => Number(item.slot || item.id) === Number(selectedSlot)) || res.data[0];
        if (current) {
          setSlotUrl(current.image_url);
          setSlotTitle(current.title || '');
        }
      }
    } catch {
      toast.error('Failed to load gallery photos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const handleSelectSlot = (slotNumber) => {
    setSelectedSlot(slotNumber);
    const item = gallery.find((g) => Number(g.slot || g.id) === Number(slotNumber));
    if (item) {
      setSlotUrl(item.image_url);
      setSlotTitle(item.title || '');
    } else {
      setSlotUrl('');
      setSlotTitle(`Gym Picture ${slotNumber}`);
    }
  };

  // Convert uploaded file to optimized data URL so it works offline/online with zero setup
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPEG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Compress/resize if oversized
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1400;
        const MAX_HEIGHT = 1400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);

        setSlotUrl(compressedDataUrl);
        toast.success(`Photo loaded for Picture ${selectedSlot}! Click "Update Picture" to save.`);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!slotUrl) {
      toast.error('Please select or upload an image first.');
      return;
    }

    setUpdating(true);
    try {
      const res = await updateAdminGallerySlot(selectedSlot, {
        image_url: slotUrl,
        title: slotTitle || `Gym Floor Picture ${selectedSlot}`,
      });

      if (res.data?.gallery) {
        setGallery(res.data.gallery);
      } else {
        await loadGallery();
      }

      toast.success(`Gym Picture ${selectedSlot} successfully updated! It is now live on the website.`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update gym picture.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-glacier-200 via-glacier-100 to-[#E2F3F9] px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Navigation / Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-lemon">DYNAMIC WEBSITE SHOWCASE</span>
              <span className="badge-glacier">4-PHOTO GYM FLOOR MANAGER</span>
            </div>
            <h1 className="font-heading font-black text-3xl md:text-4xl text-navy">
              Gym Photos & Floor Gallery Manager
            </h1>
            <p className="text-xs text-navy/70 mt-1 font-medium">
              Update the 4 showcase photos displayed publicly on the gym floor section.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/dashboard"
              className="btn-navy-outline text-xs py-2 px-4 bg-white"
            >
              <FaArrowLeft size={12} /> Dashboard
            </Link>
            <Link
              to="/admin/members"
              className="btn-navy-outline text-xs py-2 px-4 bg-white"
            >
              <FaDatabase size={12} /> Members Ledger
            </Link>
            <a
              href="/#facilities"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-lemon text-xs py-2 px-4 shadow-sm"
            >
              <FaEye size={12} /> View Live on Site
            </a>
          </div>
        </div>

        {/* 4-Slot Overview Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {[1, 2, 3, 4].map((slotNum) => {
            const item = gallery.find((g) => Number(g.slot || g.id) === slotNum);
            const isSelected = selectedSlot === slotNum;
            const imgSrc = item?.image_url || '/assets/about_us.jpg';

            return (
              <div
                key={slotNum}
                onClick={() => handleSelectSlot(slotNum)}
                className={`cursor-pointer rounded-2xl overflow-hidden transition-all duration-200 border-3 relative bg-white shadow-md ${
                  isSelected
                    ? 'border-navy ring-4 ring-lemon shadow-xl scale-[1.02]'
                    : 'border-glacier-300 hover:border-glacier-500 hover:shadow-lg'
                }`}
              >
                {/* Photo Preview Container (Clean, no text on image) */}
                <div className="relative h-48 w-full bg-navy-dark overflow-hidden">
                  <img
                    src={imgSrc}
                    alt={`Gym Floor Picture ${slotNum}`}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-navy/90 text-lemon font-heading font-black text-xs px-2.5 py-1 rounded-lg border border-lemon/40 shadow-sm">
                    Picture {slotNum}
                  </div>
                  {isSelected && (
                    <span className="absolute top-2.5 right-2.5 bg-lemon text-navy text-[11px] font-heading font-black px-2 py-0.5 rounded-full shadow-md uppercase">
                      Editing Now
                    </span>
                  )}
                </div>

                {/* Card Footer */}
                <div className="p-3 bg-white flex items-center justify-between border-t border-glacier-200">
                  <span className="font-heading font-bold text-xs text-navy truncate">
                    {item?.title || `Picture Slot #${slotNum}`}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewEnlarged(imgSrc);
                    }}
                    className="text-glacier-deep hover:text-navy p-1"
                    title="Enlarge preview"
                  >
                    <FaEye size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Editor Form for Selected Slot */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-2 border-glacier-300">
          <div className="flex items-center justify-between pb-4 border-b border-glacier-ice mb-6">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-navy text-lemon flex items-center justify-center font-heading font-black text-base shadow-sm">
                {selectedSlot}
              </span>
              <div>
                <h2 className="font-heading font-black text-xl text-navy">
                  Editing Picture {selectedSlot}
                </h2>
                <p className="text-xs text-navy/70 font-medium">
                  Select a new image or upload from your device. Changes reflect instantly on the public gym floor.
                </p>
              </div>
            </div>
            <button
              onClick={loadGallery}
              className="text-xs text-navy/70 hover:text-navy flex items-center gap-1 font-heading font-bold"
            >
              <FaSyncAlt size={11} /> Refresh
            </button>
          </div>

          <form onSubmit={handleSaveUpdate} className="grid md:grid-cols-2 gap-8">
            {/* Left: Live Preview */}
            <div>
              <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-2">
                Live Preview (Picture {selectedSlot})
              </label>
              <div className="relative rounded-2xl overflow-hidden border-2 border-glacier-border h-72 bg-navy-dark shadow-inner group">
                <img
                  src={slotUrl || '/assets/about_us.jpg'}
                  alt={`Preview for Picture ${selectedSlot}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPreviewEnlarged(slotUrl)}
                  className="absolute bottom-3 right-3 bg-navy/80 hover:bg-navy text-white text-xs px-3 py-1.5 rounded-lg font-heading font-bold flex items-center gap-1.5 shadow-md transition-all"
                >
                  <FaEye size={12} /> Click to Enlarge
                </button>
              </div>
            </div>

            {/* Right: Upload and Preset Options */}
            <div className="space-y-5">
              {/* Option A: Upload from Device */}
              <div>
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  Option 1: Upload Photo from Phone or Laptop
                </label>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-glacier-border hover:border-navy rounded-2xl p-4 bg-glacier-light/40 cursor-pointer transition-colors group">
                  <FaUpload className="text-glacier-deep group-hover:text-navy text-xl mb-1 transition-colors" />
                  <span className="text-xs font-heading font-bold text-navy">Click to browse or take photo</span>
                  <span className="text-[10px] text-navy/60 font-medium mt-0.5">JPEG, PNG, WebP automatically optimized</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Option B: Choose from Presets */}
              <div>
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  Option 2: Select from Available Gym Photos
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                  {AVAILABLE_PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setSlotUrl(preset.url)}
                      className={`text-left p-2 rounded-xl text-xs font-medium border flex items-center gap-2 transition-all ${
                        slotUrl === preset.url
                          ? 'border-navy bg-navy text-lemon font-bold shadow-sm'
                          : 'border-glacier-border bg-white text-navy hover:bg-glacier-light'
                      }`}
                    >
                      <img src={preset.url} alt={preset.label} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                      <span className="truncate text-[11px]">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Option C: Image URL Input */}
              <div>
                <label className="block text-xs uppercase font-heading font-extrabold text-navy mb-1.5">
                  Option 3: Or Paste Custom Image URL
                </label>
                <input
                  type="text"
                  value={slotUrl}
                  onChange={(e) => setSlotUrl(e.target.value)}
                  placeholder="/assets/machine2.jpeg or https://..."
                  className="w-full bg-white border border-glacier-300 rounded-xl px-4 py-2.5 text-xs font-mono text-navy focus:ring-2 focus:ring-lemon outline-none"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={updating}
                  className="btn-lemon-pill w-full py-3.5 justify-center text-xs sm:text-sm font-heading font-black shadow-lg hover:scale-105 active:scale-95 transition-all"
                >
                  {updating ? (
                    'Saving Picture...'
                  ) : (
                    <>
                      <FaCheck size={14} /> Save & Update Picture {selectedSlot} Live
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Enlarged Lightbox Modal */}
      {previewEnlarged && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/90 backdrop-blur-md p-4 animate-in fade-in"
          onClick={() => setPreviewEnlarged(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl border-4 border-navy bg-black">
            <img
              src={previewEnlarged}
              alt="Enlarged Gym Floor"
              className="w-full h-full max-h-[85vh] object-contain"
            />
            <button
              onClick={() => setPreviewEnlarged(null)}
              className="absolute top-4 right-4 bg-navy text-lemon px-3 py-1.5 rounded-full text-xs font-heading font-black uppercase shadow-lg border border-lemon"
            >
              ✕ Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
