
import React, { useState, useCallback, useEffect } from 'react';
import UploadScanner from './components/UploadScanner';
import AnalysisPanel from './components/AnalysisPanel';
import { analyzePerson } from './services/geminiService';
import { InvestigationResult, AnalysisStatus, HistoryItem } from './types';
import { Shield, LayoutDashboard, Database, Settings, LogOut, MessageSquareText, AlertTriangle, History, Trash2, Clock, ChevronRight } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<InvestigationResult | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [additionalDesc, setAdditionalDesc] = useState<string>("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<'analysis' | 'history'>('analysis');

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('eagleeye_search_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Lỗi khi tải lịch sử:", e);
      }
    }
  }, []);

  const handleCapture = useCallback(async (imageData: string) => {
    try {
      setCurrentImage(imageData);
      setStatus(AnalysisStatus.SCANNING);
      
      await new Promise(r => setTimeout(r, 1500));
      setStatus(AnalysisStatus.SEARCHING);
      
      const investigationResult = await analyzePerson(imageData, additionalDesc);
      setResult(investigationResult);
      setStatus(AnalysisStatus.COMPLETED);
      setActiveTab('analysis');

      // Save to history
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        image: imageData,
        description: additionalDesc,
        result: investigationResult
      };

      const updatedHistory = [newHistoryItem, ...history];
      setHistory(updatedHistory);
      localStorage.setItem('eagleeye_search_history', JSON.stringify(updatedHistory));

    } catch (error) {
      console.error("Phân tích thất bại:", error);
      setStatus(AnalysisStatus.ERROR);
    }
  }, [additionalDesc, history]);

  const handleReset = () => {
    setStatus(AnalysisStatus.IDLE);
    setResult(null);
    setCurrentImage(null);
    setAdditionalDesc("");
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem('eagleeye_search_history', JSON.stringify(updated));
  };

  const clearAllHistory = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử tìm kiếm?")) {
      setHistory([]);
      localStorage.removeItem('eagleeye_search_history');
    }
  };

  const viewHistoryDetail = (item: HistoryItem) => {
    setResult(item.result);
    setCurrentImage(item.image);
    setAdditionalDesc(item.description);
    setStatus(AnalysisStatus.COMPLETED);
    setActiveTab('analysis');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#05070a] font-sans selection:bg-blue-500/30">
      {/* Thanh Điều Hướng */}
      <nav className="hidden lg:flex flex-col w-20 bg-[#0a0f18] border-r border-slate-800 items-center py-8 gap-10 shrink-0">
        <div className="bg-blue-600 p-3 rounded-xl shadow-lg shadow-blue-900/20">
          <Shield className="text-white" size={28} />
        </div>
        <div className="flex flex-col gap-8 text-slate-500">
          <div title="Bảng điều khiển" onClick={() => setActiveTab('analysis')}>
            <LayoutDashboard className={`cursor-pointer transition-colors ${activeTab === 'analysis' ? 'text-blue-400' : 'hover:text-blue-400'}`} />
          </div>
          <div title="Lịch sử hệ thống" onClick={() => setActiveTab('history')}>
            <History className={`cursor-pointer transition-colors ${activeTab === 'history' ? 'text-blue-400' : 'hover:text-blue-400'}`} />
          </div>
          <div title="Cơ sở dữ liệu">
            <Database className="hover:text-blue-400 cursor-pointer transition-colors" />
          </div>
        </div>
        <div className="mt-auto">
          <div title="Đăng xuất">
            <LogOut className="text-red-500/60 hover:text-red-500 cursor-pointer transition-colors" />
          </div>
        </div>
      </nav>

      {/* Vùng Nội Dung Chính */}
      <main className="flex-1 flex flex-col p-4 lg:p-8 overflow-y-auto max-h-screen custom-scrollbar">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
              MẮT ĐẠI BÀNG <span className="text-blue-500 text-2xl">EAGLEEYE V.3.2</span>
            </h1>
            <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">Hệ thống Đối soát Thông tin Hình ảnh Công cộng</p>
          </div>
          <div className="flex gap-6 items-center">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Trạng thái hệ thống</span>
              <span className="text-green-400 text-xs font-bold flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                SẴN SÀNG TRUY VẤN
              </span>
            </div>
          </div>
        </header>

        <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* Cột Trái: Thu nhận Dữ liệu */}
          <div className="xl:col-span-7 flex flex-col gap-6">
            <div className="flex-1 min-h-[400px]">
              <UploadScanner 
                onCapture={handleCapture} 
                isScanning={status === AnalysisStatus.SCANNING || status === AnalysisStatus.SEARCHING} 
              />
            </div>
            
            <div className="bg-[#0a0f18] p-5 rounded-lg border border-slate-800 shadow-lg">
              <div className="flex items-center gap-2 mb-3 text-blue-400 text-xs font-bold uppercase tracking-widest">
                <MessageSquareText size={16} />
                Thông tin mô tả bổ sung
              </div>
              <textarea 
                value={additionalDesc}
                onChange={(e) => setAdditionalDesc(e.target.value)}
                placeholder="Ví dụ: Người trong ảnh mặc áo đen, có hình xăm ở cổ, thường xuất hiện tại khu vực miền Tây..."
                className="w-full bg-slate-900/50 border border-slate-700 rounded-md p-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 transition-all min-h-[100px] resize-none"
              />
            </div>
          </div>

          {/* Cột Phải: Kết quả & Lịch sử */}
          <div className="xl:col-span-5 flex flex-col h-full min-h-[600px] gap-4">
             {/* Tab Switcher for Mobile/XL Layout */}
             <div className="flex bg-[#0a0f18] p-1 rounded-lg border border-slate-800 shrink-0">
                <button 
                  onClick={() => setActiveTab('analysis')}
                  className={`flex-1 py-2 rounded-md text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'analysis' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Kết Quả Phân Tích
                </button>
                <button 
                  onClick={() => setActiveTab('history')}
                  className={`flex-1 py-2 rounded-md text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'history' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Lịch Sử ({history.length})
                </button>
             </div>

             <div className="flex-1 overflow-hidden">
                {activeTab === 'analysis' ? (
                  <AnalysisPanel status={status} result={result} onReset={handleReset} />
                ) : (
                  <div className="flex flex-col h-full bg-[#0a0f18] rounded-lg border border-slate-800 overflow-hidden shadow-2xl">
                    <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/20">
                      <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest">
                        <Clock size={16} /> Lịch sử tìm kiếm
                      </div>
                      {history.length > 0 && (
                        <button onClick={clearAllHistory} className="text-red-500 hover:text-red-400 p-1 transition-colors" title="Xóa tất cả">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
                      {history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-600 py-12">
                          <History size={48} className="mb-4 opacity-20" />
                          <p className="text-sm">Chưa có bản ghi tìm kiếm nào.</p>
                        </div>
                      ) : (
                        history.map((item) => (
                          <div 
                            key={item.id}
                            onClick={() => viewHistoryDetail(item)}
                            className="group flex items-center gap-3 p-3 bg-slate-900/40 hover:bg-slate-800/60 border border-slate-800 hover:border-blue-500/30 rounded-lg cursor-pointer transition-all"
                          >
                            <div className="relative w-14 h-14 rounded overflow-hidden border border-slate-700 shrink-0">
                              <img src={item.image} className="w-full h-full object-cover grayscale brightness-125" alt="History" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-bold text-slate-200 truncate">{item.result.identity || "Chưa xác định"}</h4>
                              <p className="text-[10px] text-slate-500 mb-1">{new Date(item.timestamp).toLocaleString('vi-VN')}</p>
                              <p className="text-[10px] text-slate-400 truncate opacity-60 italic">"{item.result.summary.substring(0, 50)}..."</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                               <button 
                                 onClick={(e) => deleteHistoryItem(item.id, e)}
                                 className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-500 transition-all"
                               >
                                 <Trash2 size={14} />
                               </button>
                               <ChevronRight size={16} className="text-slate-700 group-hover:text-blue-500 transition-colors" />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
             </div>
          </div>
        </div>
      </main>

      {/* Chân trang với Tuyên bố chối từ trách nhiệm */}
      <footer className="bg-[#0a0f18] border-t border-slate-800 px-6 py-4 flex flex-col gap-3 shrink-0">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-red-500 font-bold text-xs uppercase tracking-tighter">
              <AlertTriangle size={14} />
              TUYÊN BỐ CHỐI TỪ TRÁCH NHIỆM & CẢNH BÁO
            </div>
            <p className="text-[10px] text-slate-500 leading-tight max-w-5xl italic">
              Phần mềm được thiết kế bởi <strong>Trần Chí Thiện</strong>. Bạn hãy cân nhắc khi sử dụng và tôi không chịu trách nhiệm về tính xác thực của thông tin được cung cấp bởi AI và tuyên bố chối từ trách nhiệm đối với bất kỳ hậu quả, thiệt hại hoặc vấn đề pháp lý nào phát sinh từ việc sử dụng phần mềm này. Kết quả chỉ mang tính chất tham khảo dựa trên dữ liệu công khai trên Internet.
            </p>
          </div>
          <div className="text-[10px] font-mono text-slate-600 shrink-0 bg-slate-900 px-3 py-1 rounded border border-slate-800">
            ENGINE: GEMINI 3 PRO | SEARCH GROUNDING: ACTIVE
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
