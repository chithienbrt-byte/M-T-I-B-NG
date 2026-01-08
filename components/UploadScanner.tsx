
import React, { useRef, useState, useCallback } from 'react';
import { Upload, FileVideo, FileImage, X, Scan, Play } from 'lucide-react';

interface UploadScannerProps {
  onCapture: (imageData: string) => void;
  isScanning: boolean;
}

const UploadScanner: React.FC<UploadScannerProps> = ({ onCapture, isScanning }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'image' | 'video' | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) { // Giới hạn 50MB
        alert("Tệp quá lớn. Vui lòng chọn tệp nhỏ hơn 50MB.");
        return;
      }

      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');

      if (!isVideo && !isImage) {
        alert("Định dạng không hỗ trợ. Vui lòng chọn hình ảnh hoặc video.");
        return;
      }

      if (isVideo) {
        setFileType('video');
      } else {
        setFileType('image');
      }

      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleVideoLoad = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    if (video.duration > 11) {
      alert("Video vượt quá 10 giây. Vui lòng cắt ngắn video.");
      clearFile();
    }
  };

  const clearFile = () => {
    setPreviewUrl(null);
    setFileType(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processAnalysis = () => {
    if (fileType === 'image' && previewUrl) {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current!;
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0);
        onCapture(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.src = previewUrl;
    } else if (fileType === 'video' && videoRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current!;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      onCapture(canvas.toDataURL('image/jpeg', 0.9));
    }
  };

  return (
    <div className="relative w-full aspect-video bg-[#0a0c10] rounded-xl overflow-hidden border border-blue-900/30 flex flex-col items-center justify-center group shadow-2xl">
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,video/*"
        className="hidden"
      />

      {!previewUrl ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center p-12 cursor-pointer hover:bg-blue-900/10 transition-all w-full h-full border-2 border-dashed border-slate-800 hover:border-blue-500/50"
        >
          <div className="bg-blue-600/20 p-6 rounded-full mb-4 group-hover:scale-110 transition-transform">
            <Upload className="text-blue-500" size={48} />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Tải Lên Dữ Liệu Phân Tích</h3>
          <p className="text-slate-500 text-sm text-center max-w-xs">
            Hỗ trợ Hình ảnh hoặc Video ngắn (dưới 10 giây). <br/>
            Nhấp để duyệt hoặc kéo thả tệp vào đây.
          </p>
          <div className="flex gap-4 mt-6">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-600 font-bold border border-slate-800 px-3 py-1 rounded">
              <FileImage size={14} /> JPG/PNG
            </div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-600 font-bold border border-slate-800 px-3 py-1 rounded">
              <FileVideo size={14} /> MP4/MOV &lt; 10S
            </div>
          </div>
        </div>
      ) : (
        <div className="relative w-full h-full">
          {fileType === 'image' ? (
            <img src={previewUrl} className="w-full h-full object-contain bg-black" alt="Xem trước" />
          ) : (
            <video 
              ref={videoRef}
              src={previewUrl} 
              onLoadedMetadata={handleVideoLoad}
              className="w-full h-full object-contain bg-black"
              controls
            />
          )}

          {isScanning && <div className="scan-line" />}

          <div className="absolute top-4 right-4 flex gap-2">
            <button 
              onClick={clearFile}
              className="bg-red-500/80 hover:bg-red-600 p-2 rounded-lg text-white shadow-lg transition-colors"
              title="Gỡ bỏ"
            >
              <X size={20} />
            </button>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
             <button 
              onClick={processAnalysis}
              disabled={isScanning}
              className="flex items-center gap-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white px-8 py-4 rounded-full font-bold shadow-2xl transition-all transform hover:scale-105 active:scale-95 border-4 border-blue-400/30"
             >
               {isScanning ? (
                 <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ĐANG PHÂN TÍCH...
                 </>
               ) : (
                 <>
                  <Scan size={24} />
                  BẮT ĐẦU PHÂN TÍCH HÌNH ẢNH
                 </>
               )}
             </button>
          </div>

          {fileType === 'video' && !isScanning && (
            <div className="absolute top-4 left-4 bg-yellow-500/20 backdrop-blur-md px-3 py-1 rounded border border-yellow-500/50 flex items-center gap-2">
              <Play size={12} className="text-yellow-500" />
              <span className="text-[10px] font-bold text-yellow-100 uppercase">Dừng tại khung hình cần phân tích</span>
            </div>
          )}
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default UploadScanner;
