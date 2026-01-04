
import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SplashScreen } from './components/SplashScreen';
import { AboutModal } from './components/AboutModal';
import { HelpModal } from './components/HelpModal';
import { NotificationPopup } from './components/NotificationPopup';
import { SystemLogs } from './components/SystemLogs';
import { AppConfig, QueueItem, TabType, TLXVoice, LogEntry } from './types';
import { generateSpeechTLX, generateContentTLX, parseScriptToDialogue, createWavBlob } from './services/geminiService';
import { 
  Play, Edit2, MessageSquare, 
  Sparkles, Zap, Crown, Loader2, Download, Volume2, 
  Wand2, Copy, Eraser, Quote, Layers, ChevronRight,
  Headphones, X, User, Mic, Activity,
  Maximize, Minimize, ListMusic, BarChart2, Square
} from 'lucide-react';

const PRESETS = [
  { id: 'tiktok', name: 'TikTok', speed: 1.15, stability: 0.35 },
  { id: 'story', name: 'Story', speed: 0.85, stability: 0.7 },
  { id: 'news', name: 'News', speed: 1.0, stability: 0.95 },
];

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('edit');
  const [inputText, setInputText] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('System Standby');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLogsOpen, setIsLogsOpen] = useState(false);
  
  // Mobile: default closed, Desktop: default open
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isZenMode, setIsZenMode] = useState(false);
  
  const [dialogueLines, setDialogueLines] = useState<{character: string, text: string, voice: string, mood?: string}[]>([]);
  const [lastGenerated, setLastGenerated] = useState<QueueItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Audio References for Play/Pause Control
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Modals
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [notification, setNotification] = useState<{isOpen: boolean, message: string, type: 'error' | 'success' | 'warning' | 'info'}>({
    isOpen: false, message: '', type: 'info'
  });

  const [config, setConfig] = useState<AppConfig>({
    plan: 'PRO STUDIO',
    selectedVoice: TLXVoice.GEMINI_PRO_STUDIO,
    mastering: { delay: 0, stability: 0.5, similarity: 0.75, speed: 1.0, style: 0.0, speakerBoost: true },
    customVoices: [], 
    engine: 'TLX'
  });

  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    };
    setLogs(prev => [...prev.slice(-49), newLog]);
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    const handleResize = () => {
       if (window.innerWidth < 768) setIsSidebarOpen(false);
       else setIsSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {
        // Source might already be stopped
      }
      audioSourceRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsPlaying(false);
  };

  const playAudio = (item: QueueItem) => {
    // Toggle functionality: If playing, stop it.
    if (isPlaying) {
      stopAudio();
      return;
    }

    if (!item.audioData) return;

    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const source = ctx.createBufferSource();
    source.buffer = item.audioData;
    source.connect(ctx.destination);
    
    audioContextRef.current = ctx;
    audioSourceRef.current = source;
    
    setIsPlaying(true);
    source.start(0);
    source.onended = () => {
      setIsPlaying(false);
      // Clean up ref if it's the current one
      if (audioSourceRef.current === source) {
        audioSourceRef.current = null;
        if (audioContextRef.current) {
          audioContextRef.current.close();
          audioContextRef.current = null;
        }
      }
    };
    setLastGenerated(item);
  };

  const handleProcess = async () => {
    if (!inputText.trim() || inputText.trim().length < 2) {
        setNotification({ isOpen: true, message: "Vui lòng nhập nội dung kịch bản (tối thiểu 2 ký tự).", type: 'warning' });
        return;
    }
    
    setIsProcessing(true);
    setStatusMessage("Neural Encoding...");
    addLog(`Synthesizing: ${inputText.substring(0, 30)}...`, "info");

    try {
      const result = await generateSpeechTLX(inputText, config.selectedVoice, config.mastering.speed);
      
      if (result.error) {
        if (result.isQuotaError) {
          addLog("Quota Limit reached (429). Action deferred.", "warning");
          setNotification({ 
            isOpen: true, 
            message: "Hạn ngạch API đã tạm thời hết (429). Vui lòng thử lại sau giây lát.", 
            type: 'warning' 
          });
          setStatusMessage("Quota Exceeded");
        } else {
          throw new Error(result.error);
        }
        return;
      }

      const newItem: QueueItem = {
        id: Date.now().toString(),
        text: inputText,
        voiceName: config.selectedVoice,
        status: 'done',
        audioData: result.audioBuffer!,
        rawAudio: result.rawAudio
      };

      setQueue(prev => [newItem, ...prev].slice(0, 20));
      setLastGenerated(newItem);
      addLog("Mastering success. Buffer synced.", "success");
      setStatusMessage("Render Complete");
      setNotification({ isOpen: true, message: "Đã render thành công!", type: 'success' });
      setInputText('');
    } catch (error: any) {
      addLog(`Critical Error: ${error.message}`, "error");
      setNotification({ isOpen: true, message: error.message, type: 'error' });
      setStatusMessage("System Fault");
    } finally {
      setIsProcessing(false);
      setTimeout(() => setStatusMessage("Ready"), 3000);
    }
  };

  const handleDownload = (item: QueueItem) => {
    if (!item.rawAudio) return;
    const blob = createWavBlob(item.rawAudio);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TLX_Studio_${item.id}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addLog(`Exported file: TLX_Studio_${item.id}.wav`, "success");
  };

  const handleDialogueAnalysis = async () => {
    if (!inputText.trim()) {
      setNotification({ isOpen: true, message: "Vui lòng nhập kịch bản vào Editor trước khi phân tích.", type: 'warning' });
      return;
    }
    setIsProcessing(true);
    addLog("Analyzing linguistic structure...", "info");
    try {
      const result = await parseScriptToDialogue(inputText);
      if (result.error) throw new Error(result.error);
      setDialogueLines(result.lines || []);
      setActiveTab('dialogue');
      addLog(`Extracted ${result.lines?.length || 0} dialogue nodes.`, "success");
    } catch (error: any) {
      addLog(`Dialogue Engine Error: ${error.message}`, "error");
      setNotification({ isOpen: true, message: error.message, type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateAIScript = async () => {
    if (!aiPrompt.trim()) return;
    setIsProcessing(true);
    addLog("Gemini Pro is composing...", "info");
    try {
      const result = await generateContentTLX(aiPrompt);
      if (result.error) throw new Error(result.error);
      if (result.text) {
        setInputText(result.text);
        setActiveTab('edit');
        addLog("AI Script synchronized with Editor.", "success");
        setAiPrompt('');
      }
    } catch (error: any) {
      addLog(`AI Composer Error: ${error.message}`, "error");
      setNotification({ isOpen: true, message: error.message, type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const estTime = Math.ceil(wordCount / 2.5);

  if (loading) return <SplashScreen />;

  return (
    <div className={`flex h-screen bg-tlx-bg text-gray-200 font-sans selection:bg-tlx-gold selection:text-black transition-all duration-700 overflow-hidden`}>
      <Sidebar 
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        config={config} 
        setConfig={setConfig} 
        showNotification={(msg, type) => setNotification({isOpen: true, message: msg, type})} 
      />
      
      <main className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden">
        {!isZenMode && (
           <Header 
              onOpenAbout={() => setIsAboutOpen(true)} 
              onOpenHelp={() => setIsHelpOpen(true)} 
              onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
           />
        )}
        
        <div className="h-14 border-b border-white/5 glass-premium flex items-center justify-between px-4 md:px-6 shrink-0 z-10">
          <div className="flex items-center gap-4 md:gap-10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-gradient-to-br from-tlx-gold to-tlx-goldMuted flex items-center justify-center border border-tlx-gold/40 shadow-[0_0_20px_rgba(255,215,0,0.2)]">
                <Crown size={14} className="text-black" />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none mb-1">TLX PRO EDITION</span>
                <span className="text-[10px] md:text-xs font-bold text-white uppercase tracking-tighter">Studio Pro Plus</span>
              </div>
            </div>
            
            <div className="h-8 w-px bg-white/10 hidden md:block"></div>

            <div className="hidden lg:flex items-center gap-6">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 rounded-lg border border-green-500/20">
                <Activity size={12} className="text-green-500 animate-pulse" />
                <span className="text-[10px] font-black text-green-500 uppercase tracking-tighter">Engine Online</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsZenMode(!isZenMode)}
              className="p-3 text-gray-500 hover:text-white hover:bg-white/5 rounded-2xl transition-all group hidden md:block"
              title={isZenMode ? "Exit Zen Mode" : "Focus Writer Mode"}
            >
              {isZenMode ? <Minimize size={20}/> : <Maximize size={20} className="group-hover:scale-110"/>}
            </button>
            <div className="w-px h-6 bg-white/10 hidden md:block"></div>
            <button 
              onClick={() => {
                if (queue.length > 0) handleDownload(queue[0]);
                else setNotification({ isOpen: true, message: "Chưa có audio nào để xuất.", type: 'warning' });
              }}
              className="flex items-center gap-2 px-4 md:px-6 py-2 md:py-2.5 bg-tlx-gold text-black rounded-xl md:rounded-2xl text-[10px] md:text-[11px] font-black hover:scale-[1.05] transition-all shadow-[0_10px_30px_rgba(255,215,0,0.25)] uppercase tracking-widest active:scale-95"
            >
              <Zap size={14} fill="currentColor"/> <span className="hidden md:inline">XUẤT AUDIO</span><span className="md:hidden">XUẤT</span>
            </button>
          </div>
        </div>

        {!isZenMode && (
          <div className="flex px-4 md:px-8 mt-4 md:mt-6 gap-2 md:gap-6 shrink-0 overflow-x-auto no-scrollbar">
            {[
              { id: 'edit', label: 'Script Editor', icon: Edit2 },
              { id: 'dialogue', label: 'Dialogue', icon: ListMusic },
              { id: 'subtitle', label: 'AI Composer', icon: Wand2 },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-4 text-[11px] md:text-[12px] font-black uppercase transition-all tracking-[0.15em] border-b-2 whitespace-nowrap ${
                  activeTab === tab.id ? 'tab-active border-tlx-gold text-tlx-gold' : 'text-gray-600 border-transparent hover:text-gray-300'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>
        )}

        <div className={`flex-1 overflow-hidden flex flex-col animate-fade-in ${isZenMode ? 'p-6 md:p-20 max-w-6xl mx-auto w-full' : 'mx-4 md:mx-8 mb-4 md:mb-8 mt-4'}`}>
          {activeTab === 'edit' && (
            <div className="flex-1 flex flex-col gap-4 md:gap-8 overflow-hidden">
              <div className="flex-1 glass-premium rounded-2xl md:rounded-[3rem] flex flex-col overflow-hidden relative group border-white/5 hover:border-tlx-gold/20 transition-all duration-500">
                <div className="h-14 md:h-16 border-b border-white/5 bg-white/[0.01] px-4 md:px-10 flex items-center justify-between">
                  <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                    <div className="flex gap-2">
                      {PRESETS.map(p => (
                        <button key={p.id} className="px-3 md:px-5 py-1.5 md:py-2 bg-white/5 hover:bg-tlx-gold hover:text-black rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black border border-white/5 transition-all uppercase tracking-widest whitespace-nowrap">{p.name}</button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex-1 relative">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Bắt đầu viết kịch bản của bạn tại đây..."
                    className="w-full h-full bg-transparent p-6 md:p-12 text-lg md:text-2xl leading-[1.6] md:leading-[1.8] outline-none resize-none custom-scrollbar font-medium tracking-tight placeholder:text-gray-800 transition-all"
                  />
                  <div className="absolute top-12 left-2 md:left-6 w-1 h-[calc(100%-6rem)] bg-white/5 rounded-full hidden md:block"></div>
                </div>

                <div className="absolute bottom-4 md:bottom-10 right-4 md:right-10 flex items-center gap-4 md:gap-10">
                  <div className="flex gap-2 md:gap-4 p-1.5 md:p-2 bg-black/40 backdrop-blur-xl rounded-xl md:rounded-2xl border border-white/5">
                    <button onClick={() => setInputText('')} className="p-3 md:p-4 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg md:rounded-xl transition-all" title="Wipe Script"><Eraser size={18} className="md:w-[22px] md:h-[22px]"/></button>
                    <button onClick={() => navigator.clipboard.writeText(inputText)} className="p-3 md:p-4 text-gray-500 hover:text-tlx-gold hover:bg-tlx-gold/10 rounded-lg md:rounded-xl transition-all" title="Copy to Clipboard"><Copy size={18} className="md:w-[22px] md:h-[22px]"/></button>
                  </div>
                  <button 
                    onClick={handleProcess}
                    disabled={isProcessing || !inputText.trim()}
                    className="h-14 md:h-18 px-8 md:px-16 bg-tlx-gold text-black rounded-[2rem] md:rounded-[2.5rem] font-black text-sm md:text-base tracking-[0.2em] uppercase flex items-center gap-3 md:gap-5 shadow-[0_20px_50px_rgba(255,215,0,0.3)] hover:scale-[1.03] active:scale-95 transition-all disabled:opacity-30 relative overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                    {isProcessing ? <Loader2 className="animate-spin" size={20}/> : <Zap fill="currentColor" size={20} />}
                    <span className="relative z-10">RENDER</span>
                  </button>
                </div>
              </div>

              <div className="h-36 md:h-44 shrink-0 flex gap-4 md:gap-6 overflow-x-auto pb-4 custom-scrollbar px-1">
                {queue.length === 0 && (
                   <div className="w-full flex items-center justify-center opacity-10">
                      <BarChart2 size={48}/>
                      <span className="ml-4 font-black uppercase tracking-[0.5em]">No Render Cache</span>
                   </div>
                )}
                {queue.map(item => (
                  <div key={item.id} className="w-64 md:w-80 glass-premium rounded-3xl md:rounded-[2.5rem] p-4 md:p-6 border border-white/5 flex flex-col justify-between shrink-0 hover:border-tlx-gold/40 transition-all cursor-pointer group relative overflow-hidden" onClick={() => playAudio(item)}>
                    <div className="flex items-center justify-between z-10">
                       <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-tlx-gold shadow-[0_0_8px_#FFD700]"></div>
                          <span className="text-[10px] font-black text-tlx-gold uppercase tracking-widest truncate max-w-[80px]">{item.voiceName.split(' ')[0]}</span>
                       </div>
                       <span className="text-[9px] text-gray-600 font-bold">{new Date(parseInt(item.id)).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-xs text-gray-400 line-clamp-2 italic opacity-70 group-hover:opacity-100 transition-opacity leading-relaxed my-3">"{item.text}"</p>
                    <div className="flex items-center justify-between z-10">
                      <div className="flex items-center gap-3">
                         <div className="w-9 h-9 md:w-11 md:h-11 rounded-xl md:rounded-2xl bg-tlx-gold/10 text-tlx-gold flex items-center justify-center group-hover:bg-tlx-gold group-hover:text-black transition-all shadow-lg">
                           <Volume2 size={18} className="md:w-5 md:h-5"/>
                         </div>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDownload(item); }} 
                        className="p-2 md:p-3 text-gray-600 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                      >
                        <Download size={18} className="md:w-5 md:h-5"/>
                      </button>
                    </div>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-tlx-gold/5 blur-[40px] rounded-full translate-x-16 -translate-y-16 group-hover:bg-tlx-gold/10 transition-colors"></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'dialogue' && (
            <div className="flex-1 flex flex-col gap-6 md:gap-10 overflow-hidden animate-slide-up">
              <div className="flex flex-col md:flex-row md:items-center justify-between px-2 md:px-4 gap-4">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-tr from-tlx-gold/20 to-tlx-gold/5 rounded-2xl md:rounded-[2rem] text-tlx-gold border border-tlx-gold/20 shadow-2xl flex items-center justify-center">
                    <MessageSquare size={28} className="md:w-9 md:h-9"/>
                  </div>
                  <div>
                    <h3 className="text-2xl md:text-4xl font-black tlx-gold-text uppercase tracking-tighter">Dialogue Timeline</h3>
                    <p className="text-[9px] md:text-[11px] text-gray-600 font-bold uppercase tracking-[0.4em] mt-1 md:mt-2">Neural Multitasking Processor</p>
                  </div>
                </div>
                <div className="flex gap-2 md:gap-4 self-end md:self-auto">
                  <button className="px-6 md:px-8 py-3 md:py-4 bg-white/5 text-gray-400 rounded-2xl md:rounded-3xl text-[10px] md:text-[11px] font-black hover:bg-red-500/10 hover:text-red-500 transition-all uppercase tracking-widest border border-white/5" onClick={() => setDialogueLines([])}>Wipe</button>
                  <button onClick={handleDialogueAnalysis} className="px-8 md:px-12 py-3 md:py-4 bg-tlx-accent text-white rounded-2xl md:rounded-3xl text-[10px] md:text-[11px] font-black shadow-[0_15px_40px_rgba(59,130,246,0.3)] flex items-center gap-4 hover:scale-105 transition-all uppercase tracking-widest active:scale-95">
                    <Sparkles size={16} className="md:w-5 md:h-5"/> Auto-Analyze
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 md:pr-8 custom-scrollbar space-y-4 md:space-y-8">
                {dialogueLines.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-5">
                    <Layers size={100} className="md:w-[200px] md:h-[200px]" strokeWidth={1}/>
                    <p className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter mt-8">Timeline Standby</p>
                  </div>
                ) : (
                  dialogueLines.map((line, idx) => (
                    <div key={idx} className="glass-premium rounded-[2rem] md:rounded-[3.5rem] p-6 md:p-10 border border-white/5 flex flex-col md:flex-row gap-6 md:gap-12 hover:bg-white/[0.04] transition-all group relative overflow-hidden animate-slide-up" style={{animationDelay: `${idx * 0.1}s`}}>
                      <div className="flex flex-row md:flex-col items-center gap-4 md:gap-5 shrink-0 relative z-10">
                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-[2.5rem] bg-tlx-gold/5 border border-tlx-gold/20 flex items-center justify-center text-tlx-gold shadow-inner group-hover:scale-110 transition-transform">
                           <User size={32} className="md:w-[42px] md:h-[42px]"/>
                        </div>
                        <div className="px-4 md:px-5 py-2 bg-tlx-gold/10 rounded-full border border-tlx-gold/20">
                          <span className="text-[9px] md:text-[10px] font-black text-tlx-gold uppercase tracking-[0.2em]">{line.mood || 'Natural'}</span>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-center gap-3 md:gap-5 z-10">
                        <div className="flex items-center gap-4 md:gap-6">
                          <h4 className="text-xl md:text-2xl font-black text-white uppercase tracking-widest">{line.character}</h4>
                          <ChevronRight size={18} className="text-tlx-gold/20 hidden md:block"/>
                          <div className="flex items-center gap-2 md:gap-3 px-4 md:px-6 py-2 md:py-2.5 bg-white/5 rounded-xl md:rounded-2xl border border-white/10 group-hover:border-tlx-gold/30 transition-all">
                             <Mic size={14} className="text-tlx-gold md:w-4 md:h-4"/>
                             <span className="text-xs md:text-sm font-black text-tlx-gold/90 uppercase tracking-tighter">{line.voice}</span>
                          </div>
                        </div>
                        <p className="text-xl md:text-3xl text-gray-400 leading-relaxed font-medium italic opacity-90 truncate-2-lines">"{line.text}"</p>
                      </div>

                      <div className="flex items-center justify-end md:justify-start gap-8 z-10">
                        <button 
                          className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-tlx-gold to-tlx-goldMuted text-black flex items-center justify-center shadow-[0_20px_50px_rgba(255,215,0,0.3)] hover:scale-110 active:scale-90 transition-all"
                        >
                          <Play size={28} className="md:w-10 md:h-10" fill="currentColor"/>
                        </button>
                      </div>
                      <div className="absolute left-0 top-0 h-full w-2 bg-tlx-gold/20 group-hover:bg-tlx-gold transition-colors"></div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'subtitle' && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto gap-8 md:gap-16 animate-slide-up p-4">
              <div className="text-center space-y-4 md:space-y-8">
                <div className="w-20 h-20 md:w-28 md:h-28 bg-gradient-to-tr from-tlx-gold/10 to-transparent rounded-[2rem] md:rounded-[3rem] flex items-center justify-center border border-tlx-gold/20 mx-auto shadow-2xl animate-pulse-slow">
                  <Wand2 size={40} className="text-tlx-gold md:w-[56px] md:h-[56px]"/>
                </div>
                <div>
                  <h2 className="text-4xl md:text-6xl font-black tlx-gold-text tracking-tighter uppercase mb-2 md:mb-4">AI Studio Composer</h2>
                  <p className="text-gray-500 text-xs md:text-base font-bold uppercase tracking-[0.5em] opacity-50">Transcend common scripting with Gemini Pro</p>
                </div>
              </div>

              <div className="w-full space-y-8 relative">
                <div className="absolute -top-10 -left-10 text-tlx-gold/10 pointer-events-none hidden md:block">
                   <Quote size={120} />
                </div>
                <div className="relative group">
                  <textarea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Mô tả ý tưởng của bạn (vd: Một câu chuyện trinh thám noir về thám tử AI năm 2099)..."
                    className="w-full h-64 md:h-80 bg-white/[0.02] border border-white/10 rounded-[2.5rem] md:rounded-[4rem] p-8 md:p-16 text-xl md:text-3xl focus:border-tlx-gold outline-none transition-all resize-none shadow-inner leading-relaxed placeholder:text-gray-800"
                  />
                </div>
                <button 
                  onClick={handleGenerateAIScript}
                  disabled={isProcessing || !aiPrompt.trim()}
                  className="w-full h-20 md:h-24 bg-tlx-gold text-black font-black rounded-[2rem] md:rounded-[3rem] shadow-[0_30px_70px_rgba(255,215,0,0.3)] hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-4 md:gap-8 text-lg md:text-2xl tracking-[0.25em] uppercase disabled:opacity-30 group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                  {isProcessing ? <Loader2 className="animate-spin md:w-[40px] md:h-[40px]" size={30} /> : <Sparkles size={30} className="md:w-[40px] md:h-[40px]"/>}
                  <span className="relative z-10">GENERATE STUDIO SCRIPT</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {lastGenerated && (
          <div className="fixed bottom-[3.5rem] md:bottom-24 left-2 right-2 md:left-auto md:right-14 md:w-[32rem] glass-premium rounded-[2rem] md:rounded-[3.5rem] p-4 md:p-8 border border-tlx-gold/30 shadow-[0_40px_100px_rgba(0,0,0,0.9)] flex items-center gap-4 md:gap-8 animate-slide-up z-50 group hover:border-tlx-gold transition-all duration-500 bg-[#0a0a0ae6]">
            <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl md:rounded-[2.5rem] bg-tlx-gold flex items-center justify-center text-black shrink-0 shadow-2xl relative overflow-hidden group/icon">
              <Headphones size={28} className="relative z-10 group-hover/icon:scale-110 transition-transform duration-500 md:w-[40px] md:h-[40px]"/>
              <div className="absolute inset-0 bg-white/30 translate-y-full group-hover/icon:translate-y-0 transition-transform duration-700"></div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-4 mb-2 md:mb-3">
                <div className="flex items-end gap-1 md:gap-1.5 h-4 md:h-6">
                   {[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i => (
                     <div key={i} className={`audio-viz-bar ${isPlaying ? 'animate-wave-fast' : 'h-1 opacity-20'}`} style={{animationDelay: `${i*0.08}s`, height: isPlaying ? `${5 + Math.random() * 20}px` : '4px', width: '3px'}}></div>
                   ))}
                </div>
                <span className="text-[8px] md:text-[10px] font-black text-tlx-gold uppercase tracking-[0.4em] animate-pulse">Sync Active</span>
              </div>
              <p className="text-xs md:text-sm font-bold text-gray-300 truncate italic">"{lastGenerated.text}"</p>
            </div>
            
            <div className="flex items-center gap-2 md:gap-4">
              <button 
                onClick={() => playAudio(lastGenerated)} 
                className={`w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center transition-all shadow-xl active:scale-90 ${isPlaying ? 'bg-red-500/20 text-red-500' : 'bg-white/10 text-white hover:bg-tlx-gold hover:text-black'}`}
              >
                {isPlaying ? <Square size={20} fill="currentColor" className="md:w-[28px] md:h-[28px]"/> : <Play size={20} fill="currentColor" className="md:w-[28px] md:h-[28px]"/>}
              </button>
              <button onClick={() => { stopAudio(); setLastGenerated(null); }} className="p-3 md:p-4 text-gray-700 hover:text-white transition-colors">
                <X size={20} className="md:w-[28px] md:h-[28px]"/>
              </button>
            </div>
          </div>
        )}

        <div className="hidden md:block">
           <SystemLogs logs={logs} isProcessing={isProcessing} onClear={() => setLogs([])} isOpen={isLogsOpen} onToggle={() => setIsLogsOpen(!isLogsOpen)} />
        </div>

        <div className="h-10 md:h-10 border-t border-white/5 px-4 md:px-10 flex items-center justify-between text-[9px] md:text-[10px] bg-black shrink-0 z-30">
          <div className="flex items-center gap-4 md:gap-12">
            <span className="flex items-center gap-2 md:gap-3 text-gray-500 font-black uppercase tracking-[0.2em]">
              <div className={`w-2 h-2 md:w-3 md:h-3 rounded-full ${isProcessing ? 'bg-yellow-500 animate-pulse shadow-[0_0_12px_#EAB308]' : 'bg-green-500 shadow-[0_0_12px_#22C55E]'}`}></div>
              {isProcessing ? 'Syncing...' : 'Online'}
            </span>
          </div>
          <div className="flex items-center gap-4 md:gap-8">
             <div className="font-mono text-tlx-gold/60 uppercase font-black italic tracking-widest truncate max-w-[150px]">{statusMessage}</div>
          </div>
        </div>
      </main>

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
      <NotificationPopup isOpen={notification.isOpen} message={notification.message} type={notification.type} onClose={() => setNotification(p => ({...p, isOpen: false}))} />
    </div>
  );
};

export default App;
