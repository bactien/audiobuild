
import React, { useState } from 'react';
import { 
  Mic2, Sliders, ChevronDown, Activity,
  ChevronLeft, LayoutGrid, Mic, Database, Gauge, RotateCcw
} from 'lucide-react';
import { AppConfig, TLXVoice } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
  showNotification: (msg: string, type: any) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, config, setConfig }) => {
  const [showVoiceMenu, setShowVoiceMenu] = useState(false);
  
  const updateMastering = (key: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      mastering: { ...prev.mastering, [key]: value }
    }));
  };

  const voices = [...Object.values(TLXVoice), ...config.customVoices.map(v => v.name)];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-300"
          onClick={onToggle}
        ></div>
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 md:relative md:z-40
        w-80 md:w-[22rem] bg-tlx-bg border-r border-white/5 flex flex-col h-full shrink-0
        transition-all duration-500 ease-in-out shadow-[20px_0_100px_rgba(0,0,0,0.5)]
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:w-24 md:translate-x-0'}
      `}>
        
        {/* Collapsed Desktop View */}
        {!isOpen && (
          <div className="hidden md:flex flex-col items-center py-12 w-full">
            <button onClick={onToggle} className="w-14 h-14 bg-tlx-gold/10 text-tlx-gold rounded-2xl flex items-center justify-center hover:bg-tlx-gold hover:text-black transition-all mb-12 shadow-xl active:scale-90 border border-tlx-gold/20">
              <LayoutGrid size={28}/>
            </button>
            <div className="flex-1 flex flex-col gap-10">
              <button className="p-5 text-gray-700 hover:text-white transition-all hover:scale-110"><Mic size={28}/></button>
              <button className="p-5 text-gray-700 hover:text-white transition-all hover:scale-110"><Gauge size={28}/></button>
              <button className="p-5 text-gray-700 hover:text-white transition-all hover:scale-110"><Database size={28}/></button>
            </div>
          </div>
        )}

        {/* Expanded View (Mobile & Desktop) */}
        <div className={`flex flex-col h-full w-full ${!isOpen ? 'hidden md:hidden' : 'flex'}`}>
          
          {/* Sidebar Header */}
          <div className="p-8 md:p-10 pb-6 md:pb-8 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-4 md:gap-5">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-tlx-gold rounded-[1.25rem] flex items-center justify-center shadow-[0_0_30px_rgba(255,215,0,0.2)] border border-white/20">
                <span className="text-black font-black text-2xl md:text-3xl">T</span>
              </div>
              <div className="flex flex-col">
                <h1 className="font-black text-xl md:text-2xl tracking-tighter text-white leading-none">TLX STUDIO</h1>
                <span className="text-[10px] md:text-[11px] font-black text-gray-600 uppercase tracking-[0.3em] mt-2 block">Neural Engine V4.2</span>
              </div>
            </div>
            <button onClick={onToggle} className="p-2 md:p-3 text-gray-700 hover:text-white transition-all hover:bg-white/5 rounded-2xl">
              <ChevronLeft size={24}/>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-10 md:space-y-12 scrollbar-thin">
            {/* Voice Selector Section */}
            <section className="relative">
              <label className="text-[10px] md:text-[12px] font-black text-gray-600 uppercase tracking-[0.25em] mb-4 md:mb-5 block">Active Voice Profile</label>
              <button 
                onClick={() => setShowVoiceMenu(!showVoiceMenu)}
                className="w-full glass-premium p-4 md:p-6 rounded-[2rem] border border-white/5 flex items-center justify-between hover:border-tlx-gold/40 transition-all group relative overflow-hidden"
              >
                <div className="flex items-center gap-4 md:gap-5 overflow-hidden relative z-10">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-tlx-gold/10 flex items-center justify-center text-tlx-gold shrink-0 border border-tlx-gold/20 shadow-inner">
                    <Mic2 size={18} className="md:w-5 md:h-5"/>
                  </div>
                  <div className="text-left min-w-0">
                    <div className="text-[12px] md:text-[13px] font-black text-white group-hover:text-tlx-gold truncate transition-colors">{config.selectedVoice}</div>
                    <div className="text-[9px] md:text-[10px] text-gray-600 font-bold uppercase tracking-tighter mt-1">High-Fidelity Model</div>
                  </div>
                </div>
                <ChevronDown size={18} className={`text-gray-600 transition-transform duration-500 relative z-10 ${showVoiceMenu ? 'rotate-180 text-tlx-gold' : ''}`} />
                <div className={`absolute inset-0 bg-tlx-gold/5 transition-opacity duration-500 ${showVoiceMenu ? 'opacity-100' : 'opacity-0'}`}></div>
              </button>

              {showVoiceMenu && (
                <div className="absolute top-full left-0 w-full mt-4 bg-tlx-card border border-white/10 rounded-[2rem] shadow-[0_30px_80px_rgba(0,0,0,1)] py-6 z-50 max-h-60 md:max-h-80 overflow-y-auto custom-scrollbar animate-in zoom-in-95 duration-300">
                  <div className="px-6 mb-4 text-[9px] font-black text-gray-700 uppercase tracking-widest">Available Neural Models</div>
                  {voices.map((v, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setConfig(prev => ({ ...prev, selectedVoice: v }));
                        setShowVoiceMenu(false);
                      }}
                      className={`w-full text-left px-8 py-3 md:py-4 text-[11px] md:text-[12px] font-bold hover:bg-tlx-gold/10 hover:text-tlx-gold transition-all flex items-center gap-4 group ${config.selectedVoice === v ? 'text-tlx-gold bg-tlx-gold/5' : 'text-gray-500'}`}
                    >
                      <div className={`w-2 h-2 rounded-full transition-all duration-300 ${config.selectedVoice === v ? 'bg-tlx-gold shadow-[0_0_10px_#FFD700] scale-125' : 'bg-gray-800 group-hover:bg-gray-600'}`}></div>
                      <span className="truncate">{v}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Mastering Section */}
            <section className="space-y-8 md:space-y-10">
              <div className="flex items-center justify-between">
                <label className="text-[10px] md:text-[12px] font-black text-gray-600 uppercase tracking-[0.25em] block">Audio Mastering</label>
                <button 
                  onClick={() => setConfig(prev => ({ ...prev, mastering: { ...prev.mastering, speed: 1.0, stability: 0.5 } }))}
                  className="text-[10px] md:text-[11px] text-gray-700 hover:text-tlx-gold font-black uppercase tracking-widest transition-colors flex items-center gap-2 group"
                >
                  <RotateCcw size={12} className="group-hover:rotate-[-180deg] transition-transform duration-500"/>
                  Reset
                </button>
              </div>
              
              {[
                { id: 'speed', label: 'Tempo', icon: Activity, min: 0.5, max: 2, step: 0.1, unit: 'x' },
                { id: 'stability', label: 'Stability', icon: Sliders, min: 0, max: 1, step: 0.05, unit: '%' },
              ].map(slider => (
                <div key={slider.id} className="space-y-4 md:space-y-6">
                  <div className="flex justify-between text-[10px] md:text-[12px] font-black uppercase tracking-tighter">
                    <span className="text-gray-500 flex items-center gap-3"><slider.icon size={16} className="text-tlx-gold/50"/> {slider.label}</span>
                    <span className="text-tlx-gold font-mono">{(config.mastering as any)[slider.id]}{slider.unit}</span>
                  </div>
                  <div className="relative h-3 bg-white/5 rounded-full overflow-hidden">
                    <input 
                      type="range" 
                      min={slider.min} 
                      max={slider.max} 
                      step={slider.step}
                      value={(config.mastering as any)[slider.id]}
                      onChange={(e) => updateMastering(slider.id, parseFloat(e.target.value))}
                      className="absolute inset-0 w-full h-full bg-transparent appearance-none cursor-pointer accent-tlx-gold opacity-0 z-10"
                    />
                    <div 
                      className="absolute h-full bg-gradient-to-r from-tlx-gold/40 to-tlx-gold rounded-full shadow-[0_0_20px_rgba(255,215,0,0.4)] transition-all duration-300" 
                      style={{width: `${((parseFloat((config.mastering as any)[slider.id]) - slider.min) / (slider.max - slider.min)) * 100}%`}}
                    ></div>
                  </div>
                </div>
              ))}
            </section>
          </div>

          {/* Sidebar Footer */}
          <div className="p-8 md:p-10 border-t border-white/5 bg-black/30 backdrop-blur-md shrink-0">
            <div className="flex items-center justify-between text-[10px] md:text-[11px] text-gray-700 font-black uppercase tracking-[0.3em]">
               <span className="flex items-center gap-2">Build <span className="text-gray-500">24.12-Pro</span></span>
               <span className="text-green-500/50">Stable</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
