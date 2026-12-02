import { useState, useRef, useEffect } from 'react';
import { FaCamera, FaUpload, FaTrash, FaCheckCircle, FaUserCircle, FaTimes } from 'react-icons/fa';
import { compressElementForCloud } from '../utils/imageCompressor';
import toast from 'react-hot-toast';

const SELFIE_COMPRESS_OPTS = {
  maxDimension: 320,
  targetBytes: 28 * 1024,
  initialQuality: 0.76,
  minQuality: 0.48,
};

function formatKb(bytes) {
  if (!bytes) return '';
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Reusable selfie / candidate photo capture widget.
 * Supports both native mobile front-camera file input (works over HTTP LAN & HTTPS)
 * and live in-browser webcam preview (when MediaDevices getUserMedia is available).
 */
export default function SelfieCapture({ value, onChange, required = false, compact = false }) {
  const cameraInputRef = useRef(null);
  const uploadInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [startingCamera, setStartingCamera] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [meta, setMeta] = useState(null);

  const canUseWebcam =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
    setStartingCamera(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOpen]);

  const handleOpenWebcam = async () => {
    if (!canUseWebcam) {
      cameraInputRef.current?.click();
      return;
    }

    setStartingCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      toast('Opening device camera / photo picker...', { icon: '📸' });
      cameraInputRef.current?.click();
    } finally {
      setStartingCamera(false);
    }
  };

  const handleSnapWebcam = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      toast.error('Camera is still warming up. Please wait a second.');
      return;
    }
    const result = compressElementForCloud(video, video.videoWidth, video.videoHeight, SELFIE_COMPRESS_OPTS);
    setMeta({ format: result.format, byteSize: result.byteSize });
    onChange(result.dataUrl);
    stopCamera();
    toast.success(`Candidate selfie captured (${result.format} • ${formatKb(result.byteSize)})`);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (JPEG, PNG, WebP).');
      return;
    }

    setProcessing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const result = compressElementForCloud(img, img.width, img.height, SELFIE_COMPRESS_OPTS);
        setMeta({ format: result.format, byteSize: result.byteSize });
        onChange(result.dataUrl);
        setProcessing(false);
        toast.success(`Selfie compressed for cloud (${result.format} • ${formatKb(result.byteSize)})`);
      };
      img.onerror = () => {
        setProcessing(false);
        toast.error('Could not process the selected image. Please try another photo.');
      };
      img.src = event.target.result;
    };
    reader.onerror = () => {
      setProcessing(false);
      toast.error('Failed to read image file.');
    };
    reader.readAsDataURL(file);
    // Reset value so the same file can be re-selected if needed
    e.target.value = '';
  };

  return (
    <div
      className={`rounded-2xl border-2 transition-all ${
        value
          ? 'border-green-400 bg-green-50/40'
          : 'border-dashed border-glacier-border bg-glacier-light/30'
      } ${compact ? 'p-3.5' : 'p-4 sm:p-5'}`}
    >
      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* Selfie Preview Avatar */}
        <div
          className={`relative shrink-0 rounded-2xl overflow-hidden border-2 bg-white flex items-center justify-center shadow-sm ${
            value ? 'border-green-500' : 'border-glacier-300'
          } ${compact ? 'w-20 h-20' : 'w-28 h-28'}`}
        >
          {value ? (
            <>
              <img src={value} alt="Candidate selfie preview" className="w-full h-full object-cover" />
              <span className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-green-600 text-white flex items-center justify-center shadow">
                <FaCheckCircle size={12} />
              </span>
            </>
          ) : (
            <div className="text-center p-2 text-navy/40">
              <FaUserCircle size={compact ? 34 : 44} className="mx-auto mb-1 text-glacier-500/70" />
              <span className="text-[10px] font-heading font-bold uppercase block leading-tight">
                No Selfie
              </span>
            </div>
          )}
        </div>

        {/* Controls & Guidance */}
        <div className="flex-1 w-full text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
            <span className="text-xs uppercase font-heading font-extrabold text-navy">
              Candidate Selfie / Photo {required && '*'}
            </span>
            {value && (
              <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-[10px] font-heading font-bold uppercase">
                Photo Ready{meta ? ` • ${meta.format} ${formatKb(meta.byteSize)}` : ''}
              </span>
            )}
          </div>

          <p className="text-[11px] text-navy/65 font-medium mb-3">
            Used for biometric gate verification and your RB Fitness member profile.
          </p>

          {/* Hidden native camera input (1-tap front selfie on phones) & standard upload input */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="user"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            {!cameraOpen && (
              <button
                type="button"
                onClick={handleOpenWebcam}
                disabled={startingCamera || processing}
                className="px-3.5 py-2 rounded-xl bg-navy text-lemon hover:bg-navy-light font-heading font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
              >
                <FaCamera size={12} />
                {startingCamera ? 'Starting Camera...' : value ? 'Retake Selfie' : 'Take Selfie'}
              </button>
            )}

            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              disabled={processing}
              className="px-3.5 py-2 rounded-xl font-heading font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 border bg-white text-navy border-glacier-300 hover:bg-glacier-100"
            >
              <FaUpload size={11} />
              {processing ? 'Processing...' : 'Upload Photo'}
            </button>

            {value && (
              <button
                type="button"
                onClick={() => {
                  setMeta(null);
                  onChange('');
                }}
                className="px-3 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 font-heading font-bold text-xs flex items-center gap-1 transition-all"
              >
                <FaTrash size={10} /> Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Inline Webcam Viewfinder */}
      {cameraOpen && (
        <div className="mt-4 pt-4 border-t border-glacier-200 flex flex-col items-center gap-3">
          <div className="relative w-full max-w-xs aspect-square rounded-2xl overflow-hidden bg-navy border-4 border-lemon shadow-lg">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover -scale-x-100"
            />
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleSnapWebcam}
              className="btn-lemon-pill text-xs py-2.5 px-5 shadow-md"
            >
              <FaCamera size={13} /> Snap Selfie
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="px-4 py-2.5 rounded-full bg-white border border-glacier-300 text-navy font-heading font-bold text-xs hover:bg-glacier-100 flex items-center gap-1"
            >
              <FaTimes size={12} /> Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
