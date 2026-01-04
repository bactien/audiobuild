
import React from 'react';

export const SplashScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[100] bg-[#030303] flex flex-col items-center justify-center">
      <div className="w-32 h-32 rounded-[2rem] border-4 border-tlx-gold flex items-center justify-center mb-8 shadow-[0_0_60px_rgba(255,215,0,0.2)] animate-pulse-slow">
        <span className="text-5xl font-black text-tlx-gold tracking-tighter">TLX</span>
      </div>
      
      <div className="space-y-4 text-center">
        <h1 className="text-4xl font-black text-white tracking-[0.2em] uppercase">TEXT TO VOICE PRO</h1>
        <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-tlx-gold rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
            <div className="w-2 h-2 bg-tlx-gold rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
            <div className="w-2 h-2 bg-tlx-gold rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
        </div>
        <p className="text-xs text-gray-600 uppercase font-bold tracking-widest mt-4">Initializing TLX Engine...</p>
      </div>

      <div className="absolute bottom-12 text-[10px] text-gray-700 font-black uppercase tracking-[0.5em]">
        Professional Audio Studio Environment
      </div>
    </div>
  );
};
