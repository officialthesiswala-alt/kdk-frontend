import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Camera, Play, Square } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL || '';

export function CameraPush() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [vehicleId, setVehicleId] = useState('RJ07RJ2566');
  const [streaming, setStreaming] = useState(false);
  const [status, setStatus] = useState('Ready');

  useEffect(() => {
    let timer;
    if (streaming) {
      timer = setInterval(async () => {
        if (!videoRef.current || !canvasRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        ctx.drawImage(videoRef.current, 0, 0, 480, 270);
        const frame = canvasRef.current.toDataURL('image/jpeg', 0.6);
        try {
          await axios.post(`${API_URL}/api/vts/camera/${vehicleId}/frame`, { frame });
          setStatus(`Live pushing (${new Date().toLocaleTimeString()})`);
        } catch {
          setStatus('Push error');
        }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [streaming, vehicleId]);

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    if (videoRef.current) videoRef.current.srcObject = stream;
    setStreaming(true);
  };

  const stopCamera = () => {
    setStreaming(false);
    const stream = videoRef.current?.srcObject;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    setStatus('Stopped');
  };

  return (
    <div className="min-h-screen bg-[#111827] text-white p-6 flex flex-col items-center justify-center space-y-4">
      <div className="flex items-center gap-2 text-xl font-bold"><Camera className="w-6 h-6 text-[#22C55E]" /> KDK Live Camera Push</div>
      <input
        type="text"
        value={vehicleId}
        onChange={(e) => setVehicleId(e.target.value)}
        placeholder="Vehicle No (e.g. RJ07RJ2566)"
        className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-sm text-white w-full max-w-sm"
      />
      <video ref={videoRef} autoPlay playsInline muted className="w-full max-w-sm rounded-2xl bg-black border border-white/20" />
      <canvas ref={canvasRef} width={480} height={270} className="hidden" />
      <div className="flex gap-3">
        {!streaming ? (
          <button onClick={startCamera} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#16A34A] font-semibold text-sm"><Play className="w-4 h-4" /> Start Push</button>
        ) : (
          <button onClick={stopCamera} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#EF4444] font-semibold text-sm"><Square className="w-4 h-4" /> Stop</button>
        )}
      </div>
      <p className="text-xs text-white/70">{status}</p>
    </div>
  );
}

export default CameraPush;
