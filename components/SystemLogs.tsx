
import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Activity, Cpu, ChevronUp, ChevronDown, Trash2, Eye, EyeOff, Monitor, Zap } from 'lucide-react';
import { LogEntry } from '../types';

interface SystemLogsProps {
  logs: LogEntry[];
  isProcessing: boolean;
  onClear: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const SystemLogs: React.FC<SystemLogsProps> = ({ logs, isProcessing, onClear, isOpen, onToggle }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [cpuUsage, setCpuUsage] = useState(6);
  const [ramUsage, setRamUsage] = useState(38);
  const [netUsage, setNetUsage] = useState(1.2);
  const [showVisual, setShowVisual] = useState(true);
  
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, isOpen]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isProcessing) {
         setCpuUsage(prev => Math.min(99, Math.max(82, prev + (Math.random() * 10 - 5))));
         setRamUsage(prev => Math.min(92, Math.max(74, prev + (Math.random() * 4 - 2))));
         setNetUsage(prev => Math.min(12, Math.max(8, prev + (Math.random() * 2 - 1))));
      } else {
         setCpuUsage(prev => Math.min(15, Math.max(4, prev + (Math.random() * 6 - 3))));
         setRamUsage(prev => Math.min(45, Math.max(35, prev + (Math.random() * 2 - 1))));
         setNetUsage(prev => Math.min(2.5, Math.max(0.8, prev + (Math.random() * 0.5 - 0.25))));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isProcessing]);

  const workingGifs = [
    "https://media.giphy.com/media/13HgwGsXF0aiGY/giphy.gif",
    "https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif",
    "https://media.giphy.com/media/l41lFw057lAJcYWF2/giphy.gif"
  ];
  const idleGifs = [
    "https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif",
    "https://media.giphy.com/media/JIX9t2j0ZTN9S/giphy.gif",
    "https://media.giphy.com/media/tXL4FHPSnVJ0A/giphy.gif"
  ];

  const currentGif = isProcessing ? workingGifs[0] : idleGifs[0];

  return (
    <div className={`border-t border-white/5 bg-[#030303] flex flex-col transition-all duration-700 ease-in-out z-40 ${isOpen ? 'h-72' : 'h-8'}`}>
      <div 
        onClick={onToggle}
        className="h-8 bg-black/80 border-b border-white/5 flex items-center justify-between px-10 cursor-pointer hover:bg-white/5 transition-all select-none group"
      >
        <div className="flex items-center gap-5">
           <Terminal size={14} className="text-tlx-gold"/>
           <span className="text-[10px] font-black text-gray-600 uppercase tracking-[0.4em] group-hover:text-gray-400 transition-colors">Kernel Console v4.2</span>
           {isProcessing && (
              <div className="flex items-center gap-3">
                 <div className="w-1.5 h-1.5 rounded-full bg-tlx-gold animate-ping"></div>
                 <span className="text-[9px] font-black text-tlx-gold uppercase tracking-tighter">Processing Data Streams...</span>
              </div>
           )}
        </div>
        <div className="flex items-center gap-8">
           <div className="flex items-center gap-6 mr-6">
              <div className="flex items-center gap-2">
                 <div className="w-1 h-1 rounded-full bg-blue-500"></div>
                 <span className="text-[9px] text-gray-700 font-bold uppercase tracking-widest">CPU: <span className="text-gray-500">{cpuUsage.toFixed(0)}%</span></span>
              </div>
              <div className="flex items-center gap-2">
                 <div className="w-1 h-1 rounded-full bg-green-500"></div>
                 <span className="text-[9px] text-gray-700 font-bold uppercase tracking-widest">MEM: <span className="text-gray-500">{ramUsage.toFixed(0)}%</span></span>
              </div>
           </div>
           <span className="text-[9px] font-bold text-gray-700 uppercase tracking-widest">{isOpen ? "Minimize Logs" : "Expand Logs"}</span>
           {isOpen ? <ChevronDown size={16} className="text-gray-600"/> : <ChevronUp size={16} className="text-gray-600"/>}
        </div>
      </div>

      {isOpen && (
        <div className="flex flex-1 overflow-hidden p-8 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
           {/* Terminal Area */}
           <div className="flex-1 glass-premium rounded-[2rem] p-8 font-mono text-[11px] overflow-y-auto scrollbar-thin relative shadow-inner border-white/5" ref={scrollRef}>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                 <div className="flex items-center gap-4">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/40"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/40"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/40"></div>
                    </div>
                    <span className="ml-2 text-gray-700 uppercase font-black tracking-[0.2em]">Console Output</span>
                 </div>
                 <button onClick={onClear} className="p-3 hover:bg-red-500/10 text-gray-700 hover:text-red-500 rounded-xl transition-all" title="Wipe Logs"><Trash2 size={16}/></button>
              </div>
              <div className="space-y-2">
                {logs.length === 0 && <div className="text-gray-800 italic opacity-50">Awaiting system signals...</div>}
                {logs.map((log) => (
                   <div key={log.id} className="flex gap-6 animate-in slide-in-from-left-2 duration-300">
                      <span className="text-gray-800 font-bold shrink-0">[{log.timestamp}]</span>
                      <span className={`${
                        log.type === 'error' ? 'text-red-500' : 
                        log.type === 'success' ? 'text-green-500' : 
                        log.type === 'system' ? 'text-tlx-gold' : 'text-gray-500'
                      } leading-relaxed font-medium`}>
                         {log.message}
                      </span>
                   </div>
                ))}
              </div>
           </div>

           {/* Hardware Visualization Area */}
           <div className="w-80 flex flex-col gap-6">
              <div className="grid grid-cols-2 gap-4 shrink-0">
                 <div className="glass-premium p-5 rounded-[1.75rem] border border-white/5 hover:border-tlx-gold/20 transition-all">
                    <div className="text-[10px] text-gray-700 font-black mb-2 flex items-center gap-2 uppercase tracking-tighter"><Cpu size={14} className="text-blue-500"/> Neural Proc</div>
                    <div className="text-lg font-black text-white">{cpuUsage.toFixed(1)}%</div>
                    <div className="w-full h-1 bg-white/5 rounded-full mt-3 overflow-hidden">
                       <div className="h-full bg-blue-500 transition-all duration-1000" style={{width: `${cpuUsage}%`}}></div>
                    </div>
                 </div>
                 <div className="glass-premium p-5 rounded-[1.75rem] border border-white/5 hover:border-tlx-gold/20 transition-all">
                    <div className="text-[10px] text-gray-700 font-black mb-2 flex items-center gap-2 uppercase tracking-tighter"><Zap size={14} className="text-tlx-gold"/> Traffic</div>
                    <div className="text-lg font-black text-white">{netUsage.toFixed(1)} <span className="text-[10px] text-gray-600">MB/s</span></div>
                    <div className="w-full h-1 bg-white/5 rounded-full mt-3 overflow-hidden">
                       <div className="h-full bg-tlx-gold transition-all duration-1000" style={{width: `${(netUsage/15)*100}%`}}></div>
                    </div>
                 </div>
              </div>

              <div className="flex-1 glass-premium rounded-[2rem] border border-white/5 relative overflow-hidden flex items-center justify-center group shadow-2xl">
                 <div className="noise-bg absolute inset-0 opacity-20"></div>
                 {showVisual ? (
                    <img src={currentGif} className="w-full h-full object-cover opacity-30 group-hover:opacity-60 transition-all duration-1000 grayscale group-hover:grayscale-0 scale-110 group-hover:scale-100"/>
                 ) : (
                    <div className="flex flex-col items-center gap-4 text-gray-800">
                       <Monitor size={56} strokeWidth={1} className="animate-pulse"/>
                       <span className="text-[10px] font-black uppercase tracking-[0.3em]">Feed Encrypted</span>
                    </div>
                 )}
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"></div>
                 <button 
                  onClick={() => setShowVisual(!showVisual)}
                  className="absolute bottom-4 right-4 p-3 bg-black/60 text-white/40 hover:text-white rounded-2xl opacity-0 group-hover:opacity-100 transition-all shadow-xl backdrop-blur-md border border-white/5"
                 >
                    {showVisual ? <EyeOff size={16}/> : <Eye size={16}/>}
                 </button>
                 <div className="absolute bottom-4 left-6 flex flex-col pointer-events-none">
                    <span className="text-[8px] font-black text-tlx-gold uppercase tracking-[0.2em]">Live Feed</span>
                    <span className="text-[10px] font-bold text-gray-500 font-mono">NODE_APAC_01</span>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
