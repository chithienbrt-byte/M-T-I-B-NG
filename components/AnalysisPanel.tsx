
import React from 'react';
import { InvestigationResult, AnalysisStatus } from '../types';
import { ShieldAlert, User, MapPin, Globe, ExternalLink, Activity, Info, Scan, RefreshCcw } from 'lucide-react';

interface AnalysisPanelProps {
  status: AnalysisStatus;
  result: InvestigationResult | null;
  onReset: () => void;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ status, result, onReset }) => {
  if (status === AnalysisStatus.IDLE) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500 p-8 border border-dashed border-slate-800 rounded-lg bg-slate-900/10">
        <ShieldAlert size={64} className="mb-4 opacity-20" />
        <h3 className="text-xl font-bold mb-2 text-slate-400">Hệ Thống Sẵn Sàng</h3>
        <p className="text-center text-sm opacity-60">
          Vui lòng tải lên hình ảnh hoặc video ngắn ở bảng bên trái để bắt đầu quá trình phân tích.
        </p>
      </div>
    );
  }

  if (status === AnalysisStatus.SCANNING || status === AnalysisStatus.SEARCHING) {
    return (
      <div className="flex flex-col h-full bg-slate-900/50 rounded-lg p-6 border border-blue-900/50">
        <div className="flex items-center gap-3 mb-8">
          <Activity className="text-blue-500 animate-pulse" />
          <h2 className="text-xl font-bold tracking-tight uppercase text-blue-400">Đang Xử Lý Luồng Dữ Liệu...</h2>
        </div>
        
        <div className="space-y-6">
          <div className="animate-pulse flex flex-col gap-2">
            <div className="h-4 bg-slate-800 rounded w-3/4"></div>
            <div className="h-4 bg-slate-800 rounded w-1/2"></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-24 bg-slate-800/50 rounded animate-pulse"></div>
            <div className="h-24 bg-slate-800/50 rounded animate-pulse"></div>
          </div>
          <div className="space-y-3">
             {[1, 2, 3].map(i => (
               <div key={i} className="h-8 bg-slate-800/30 rounded animate-pulse" style={{ animationDelay: `${i * 150}ms` }}></div>
             ))}
          </div>
        </div>
        
        <div className="mt-auto pt-8">
           <p className="text-xs font-mono text-blue-400/50 uppercase tracking-tighter">Đang truy vấn chỉ mục Google... Đối soát thông tin công cộng...</p>
        </div>
      </div>
    );
  }

  if (status === AnalysisStatus.ERROR) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-500 p-8 border border-red-900/30 bg-red-900/10 rounded-lg">
        <ShieldAlert size={48} className="mb-4" />
        <h3 className="text-lg font-bold mb-2">Lỗi Hệ Thống</h3>
        <p className="text-center text-sm opacity-80 mb-6">
          Không thể hoàn tất quá trình phân tích. Vui lòng thử lại.
        </p>
        <button 
          onClick={onReset}
          className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded border border-red-500/30 transition-all"
        >
          <RefreshCcw size={16} /> Thử lại
        </button>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="flex flex-col h-full bg-[#0a0f18] rounded-lg border border-blue-900/30 overflow-hidden shadow-2xl relative">
      {/* Header */}
      <div className="bg-blue-900/20 px-6 py-4 border-b border-blue-900/30 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <User className="text-blue-400" />
          <h2 className="text-xl font-bold text-white tracking-wide truncate max-w-[200px]">
            {result.identity || "Cá Nhân Phân Tích"}
          </h2>
        </div>
        <div className={`px-3 py-1 rounded text-xs font-bold whitespace-nowrap ${result.confidence > 75 ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'}`}>
          ĐỘ TIN CẬY: {result.confidence}%
        </div>
      </div>

      <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar flex-1 pb-24">
        {/* Tóm tắt phân tích */}
        <section>
          <div className="flex items-center gap-2 mb-3 text-slate-400 text-sm font-bold uppercase tracking-widest">
            <Info size={16} />
            Kết Quả Phân Tích
          </div>
          <p className="text-slate-300 leading-relaxed bg-slate-800/30 p-4 rounded border border-slate-700/50 text-sm italic">
            "{result.summary}"
          </p>
        </section>

        {/* Thông tin nhân khẩu học */}
        <div className="grid grid-cols-2 gap-4">
           <div className="bg-slate-800/30 p-4 rounded border border-slate-700/30">
              <span className="text-[10px] text-blue-400 uppercase font-bold block mb-1">Nhân khẩu học (Ước tính)</span>
              <p className="text-white font-medium text-sm">{result.visualAttributes?.gender || 'N/A'} | {result.visualAttributes?.ageRange || 'N/A'}</p>
           </div>
           <div className="bg-slate-800/30 p-4 rounded border border-slate-700/30">
              <span className="text-[10px] text-blue-400 uppercase font-bold block mb-1">Trạng thái</span>
              <p className="text-white font-medium uppercase text-sm">Đã phân tích</p>
           </div>
        </div>

        {/* Đặc điểm nhận dạng */}
        <section>
          <div className="flex items-center gap-2 mb-3 text-slate-400 text-sm font-bold uppercase tracking-widest">
            <Scan size={16} />
            Đặc Điểm Nhận Dạng
          </div>
          <div className="flex flex-wrap gap-2">
            {result.visualAttributes?.distinguishingFeatures?.map((feature, i) => (
              <span key={i} className="px-3 py-1 bg-slate-800 text-slate-200 text-xs rounded-full border border-slate-700">
                {feature}
              </span>
            )) || (
              <span className="text-xs text-slate-600 italic">Không phát hiện dấu hiệu đặc biệt</span>
            )}
          </div>
        </section>

        {/* Hiện diện trực tuyến */}
        {result.socialMediaProfiles && result.socialMediaProfiles.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3 text-slate-400 text-sm font-bold uppercase tracking-widest">
              <Globe size={16} />
              Hiện Diện Trực Tuyến
            </div>
            <div className="space-y-2">
              {result.socialMediaProfiles.map((profile, i) => (
                <a 
                  key={i} 
                  href={profile.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 bg-blue-900/10 hover:bg-blue-900/20 border border-blue-900/30 rounded group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-blue-400 font-bold text-sm">{profile.platform}</span>
                    <span className="text-slate-500 text-xs">{profile.handle}</span>
                  </div>
                  <ExternalLink size={14} className="text-slate-600 group-hover:text-blue-400" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Nguồn đối soát */}
        {result.groundingSources && result.groundingSources.length > 0 && (
          <section className="pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2 mb-3 text-slate-400 text-sm font-bold uppercase tracking-widest">
              <MapPin size={16} />
              Nguồn Trích Dẫn Web
            </div>
            <div className="space-y-2">
              {result.groundingSources.map((source, i) => (
                <a 
                  key={i} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs text-blue-400 hover:text-blue-300 transition-colors py-1 group"
                >
                  <span className="opacity-50">[{i+1}]</span>
                  <span className="truncate flex-1">{source.title}</span>
                  <ExternalLink size={10} className="opacity-0 group-hover:opacity-100 shrink-0" />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Footer Button - New Search */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0a0f18] to-transparent">
        <button 
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-xl transition-all transform hover:-translate-y-1"
        >
          <RefreshCcw size={18} /> TÌM KIẾM MỚI
        </button>
      </div>
    </div>
  );
};

export default AnalysisPanel;
