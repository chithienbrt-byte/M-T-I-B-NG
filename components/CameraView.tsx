
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, RefreshCw, Scan, Image as ImageIcon } from 'lucide-react';

interface CameraViewProps {
  onCapture: (imageData: string) => void;
  isScanning: boolean;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, isScanning }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Không thể truy cập camera. Vui lòng kiểm tra quyền thiết bị.");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        onCapture(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onCapture(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden hud-border">
      {error ? (
        <div className="flex flex-col items-center justify-center h-full text-red-400 p-4 text-center">
          <Camera size={48} className="mb-2" />
          <p>{error}</p>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-full h-full object-cover"
          />
          {isScanning && <div className="scan-line" />}
          
          <div className="absolute top-4 left-4 z-20 bg-blue-600/20 backdrop-blur-md px-3 py-1 rounded border border-blue-500/50 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold tracking-widest text-blue-100 uppercase">Luồng Tình Báo Trực Tiếp</span>
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-20">
            <label className="cursor-pointer bg-slate-800/80 hover:bg-slate-700 backdrop-blur-md p-3 rounded-full transition-all border border-slate-600 shadow-xl" title="Tải ảnh lên">
              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              <ImageIcon className="text-blue-400" size={24} />
            </label>
            
            <button 
              onClick={captureFrame}
              disabled={isScanning}
              className={`group flex items-center justify-center w-16 h-16 rounded-full border-4 transition-all shadow-2xl ${
                isScanning ? 'border-slate-600 bg-slate-800 scale-95' : 'border-blue-500 bg-blue-600/20 hover:bg-blue-600 hover:scale-110'
              }`}
              title="Quét khuôn mặt"
            >
              <Scan className={isScanning ? 'text-slate-400' : 'text-blue-100 group-hover:scale-110'} size={32} />
            </button>

            <button 
              onClick={() => {
                stream?.getTracks().forEach(t => t.stop());
                startCamera();
              }}
              className="bg-slate-800/80 hover:bg-slate-700 backdrop-blur-md p-3 rounded-full transition-all border border-slate-600 shadow-xl"
              title="Làm mới Camera"
            >
              <RefreshCw className="text-blue-400" size={24} />
            </button>
          </div>
        </>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraView;
