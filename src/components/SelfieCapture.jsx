import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, RotateCcw, Check } from 'lucide-react';

/**
 * SelfieCapture - modal webcam selfie component for attendance verification.
 *
 * Uses getUserMedia (front camera preferred) and returns a base64 data URL
 * via onCapture(dataUrl). Graceful fallback: if camera denied, shows a
 * file input with capture=user so a native camera opens on phones.
 */
export const SelfieCapture = ({ open, onClose, onCapture }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPreview(null);
    setError('');
    setReady(false);
    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setReady(true);
        }
      } catch (err) {
        console.warn('Camera failed:', err);
        setError('Camera not available. Please use file upload below.');
      }
    };
    start();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open]);

  const capture = () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c) return;
    c.width = v.videoWidth || 480;
    c.height = v.videoHeight || 640;
    const ctx = c.getContext('2d');
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const data = c.toDataURL('image/jpeg', 0.75);
    setPreview(data);
  };

  const retake = () => setPreview(null);

  const accept = () => {
    if (preview) {
      onCapture(preview);
      onClose();
    }
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4" data-testid="selfie-modal">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-[#E2E4DE]">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#1E3F30]" />
            <h3 className="font-black text-[#1E3F30]">Selfie Verification</h3>
          </div>
          <button data-testid="selfie-close-btn" onClick={onClose} className="text-[#5C665D] hover:text-[#1A1D1A]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative bg-black aspect-[3/4]">
          {!preview && (
            <video
              ref={videoRef}
              data-testid="selfie-video"
              className="w-full h-full object-cover"
              playsInline
              muted
              style={{ transform: 'scaleX(-1)' }}
            />
          )}
          {preview && (
            <img src={preview} alt="Selfie" className="w-full h-full object-cover" data-testid="selfie-preview" />
          )}
          <canvas ref={canvasRef} className="hidden" />
          {!ready && !preview && !error && (
            <div className="absolute inset-0 flex items-center justify-center text-white text-sm">
              Starting camera…
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 bg-amber-50 text-amber-800 text-xs text-center">{error}</div>
        )}

        <div className="p-4 flex items-center gap-3">
          {!preview && ready && (
            <button
              data-testid="selfie-capture-btn"
              onClick={capture}
              className="flex-1 bg-[#1E3F30] text-white rounded-full py-3 font-medium flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" /> Capture
            </button>
          )}
          {!preview && !ready && (
            <label className="flex-1 bg-[#2C5C46] text-white rounded-full py-3 font-medium text-center cursor-pointer">
              Upload Selfie
              <input
                type="file"
                accept="image/*"
                capture="user"
                className="hidden"
                onChange={handleFile}
                data-testid="selfie-file-input"
              />
            </label>
          )}
          {preview && (
            <>
              <button
                data-testid="selfie-retake-btn"
                onClick={retake}
                className="flex-1 bg-[#E2E4DE] text-[#1A1D1A] rounded-full py-3 font-medium flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Retake
              </button>
              <button
                data-testid="selfie-accept-btn"
                onClick={accept}
                className="flex-1 bg-[#1E3F30] text-white rounded-full py-3 font-medium flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" /> Use Photo
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
