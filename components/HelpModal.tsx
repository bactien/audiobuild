
import React, { useState, useEffect } from 'react';
import { X, Book, Zap, Mic2, Sparkles, Sliders, ShieldCheck, FileText, Download, Heart } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: string;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, initialTab = 'start' }) => {
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const TabButton = ({ id, label, icon: Icon }: { id: string, label: string, icon: any }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold transition-all border-l-2 ${
        activeTab === id
          ? 'bg-tlx-gold/10 border-tlx-gold text-tlx-gold'
          : 'border-transparent text-gray-400 hover:bg-[#252525] hover:text-white'
      }`}
    >
      <Icon size={16} />
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl flex flex-col overflow-hidden h-[600px]">
        
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#181818]">
          <div className="flex items-center gap-2">
            <Book size={20} className="text-tlx-gold" />
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">HƯỚNG DẪN STUDIO & PRO TIPS</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="w-64 bg-[#121212] border-r border-white/10 flex flex-col py-2 shrink-0 overflow-y-auto">
            <TabButton id="start" label="Tổng quan Studio" icon={ShieldCheck} />
            <TabButton id="tts" label="Chuyển đổi Giọng nói" icon={Mic2} />
            <TabButton id="ai" label="AI Sáng tạo (Pro)" icon={Sparkles} />
            <TabButton id="mastering" label="Tinh chỉnh Âm thanh" icon={Sliders} />
            <TabButton id="tips" label="Mẹo hay (Tips)" icon={Zap} />
          </div>

          <div className="flex-1 overflow-y-auto p-8 bg-[#181818] text-gray-300 scrollbar-thin scrollbar-thumb-gray-700">
            {activeTab === 'start' && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white mb-4 border-b border-gray-700 pb-2">1. Tổng quan Studio</h3>
                <div className="bg-blue-900/20 border border-blue-800 p-4 rounded-lg">
                  <h4 className="text-blue-400 font-bold mb-2 flex items-center gap-2"><ShieldCheck size={16}/> Chế độ Unlimited Studio</h4>
                  <p className="text-sm leading-relaxed">
                    Phiên bản TLX Studio hiện tại đã được mở khóa toàn bộ tính năng. Bạn không cần cấu hình API Key hay lo lắng về giới hạn ký tự. Hệ thống sử dụng hạ tầng Secured AI Cloud để đảm bảo tốc độ render nhanh nhất.
                  </p>
                </div>
                <ul className="list-disc pl-5 space-y-2 text-sm">
                  <li><strong className="text-white">Gemini 3 Pro Engine:</strong> Hỗ trợ phân tích ngữ cảnh và cảm xúc nhân vật chuyên sâu.</li>
                  <li><strong className="text-tlx-gold">Ultra Latency:</strong> Tốc độ chuyển đổi văn bản sang âm thanh chỉ từ 1-3 giây.</li>
                  <li><strong className="text-white">Cloud Sync:</strong> Tự động lưu trữ các bản thu trong phiên làm việc.</li>
                </ul>
              </div>
            )}

            {activeTab === 'tts' && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white mb-4 border-b border-gray-700 pb-2">2. Chuyển đổi Giọng nói</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#252525] p-4 rounded border border-gray-700">
                    <h4 className="text-white font-bold mb-2 flex items-center gap-2"><FileText size={16}/> Soạn thảo kịch bản</h4>
                    <p className="text-xs text-gray-400">
                      Nhập văn bản vào khung lớn. Hệ thống hỗ trợ không giới hạn độ dài. Bạn có thể sử dụng dấu phẩy (,) và chấm (.) để điều chỉnh nhịp nghỉ tự nhiên.
                    </p>
                  </div>
                  <div className="bg-[#252525] p-4 rounded border border-gray-700">
                     <h4 className="text-white font-bold mb-2 flex items-center gap-2"><Download size={16}/> Xuất Audio</h4>
                     <p className="text-xs text-gray-400">
                       Mỗi bản thu sẽ xuất hiện ở hàng đợi phía dưới. Bạn có thể nghe thử (Preview) hoặc tải về định dạng .WAV chất lượng phòng thu.
                     </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white mb-4 border-b border-gray-700 pb-2">3. AI Sáng tạo nội dung</h3>
                <div className="bg-purple-900/20 border border-purple-700 p-4 rounded-lg space-y-3">
                  <h4 className="text-purple-300 font-bold flex items-center gap-2"><Sparkles size={16}/> AI Script Creator:</h4>
                  <p className="text-sm">Sử dụng mô hình Gemini 3 Pro để biến ý tưởng sơ khai thành kịch bản chi tiết cho YouTube, TikTok hoặc Podcast.</p>
                  <ul className="space-y-2 text-sm list-decimal pl-5">
                    <li>Mô tả ý tưởng vào ô AI Prompt.</li>
                    <li>Bấm <strong>Generate Script</strong>.</li>
                    <li>Kiểm tra và chỉnh sửa nội dung trong Studio Editor.</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'mastering' && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white mb-4 border-b border-gray-700 pb-2">4. Tinh chỉnh Âm thanh</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-tlx-gold font-bold">Speed (Tốc độ)</h4>
                    <p className="text-sm text-gray-400">Điều chỉnh từ 0.5x đến 2.0x. Khuyên dùng 1.1x cho review phim nhanh.</p>
                  </div>
                  <div>
                    <h4 className="text-tlx-gold font-bold">Stability (Ổn định)</h4>
                    <p className="text-sm text-gray-400">Giá trị thấp giúp giọng đọc có nhiều nhấn nhá cảm xúc hơn.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'tips' && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white mb-4 border-b border-gray-700 pb-2">5. Mẹo hay cho Studio</h3>
                <div className="grid grid-cols-1 gap-4">
                   <div className="bg-[#202020] p-4 rounded border-l-4 border-green-500">
                      <h4 className="font-bold text-white mb-1">Timeline Hội Thoại</h4>
                      <p className="text-xs text-gray-400">Dùng tính năng Phân tích kịch bản để tự động tách vai nhân vật, giúp tạo video kể chuyện đa vai nhanh gấp 5 lần.</p>
                   </div>
                   <div className="bg-[#202020] p-4 rounded border-l-4 border-red-500">
                      <h4 className="font-bold text-white mb-1">Cảm xúc nhân vật</h4>
                      <p className="text-xs text-gray-400">Bạn có thể thêm mô tả cảm xúc trong Timeline để AI hiểu và điều chỉnh ngữ điệu trầm bổng phù hợp.</p>
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="p-4 bg-[#121212] border-t border-white/10 flex justify-end">
          <button onClick={onClose} className="px-6 py-2 bg-tlx-gold hover:bg-yellow-400 text-black font-bold rounded uppercase transition-colors">Bắt đầu ngay</button>
        </div>
      </div>
    </div>
  );
};
