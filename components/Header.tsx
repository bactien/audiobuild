
import React, { useState, useEffect } from 'react';
import { Settings, Menu } from 'lucide-react';

interface HeaderProps {
  onOpenAbout: () => void;
  onOpenHelp: () => void; 
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAbout, onOpenHelp, onToggleSidebar }) => {
  const [avatarGif, setAvatarGif] = useState("");

  useEffect(() => {
    const gifs = [
      "https://media.giphy.com/media/3o7aD2e1E06GehjZkc/giphy.gif",
      "https://media.giphy.com/media/8vQSQ3cNXuDGo/giphy.gif",
      "https://media.giphy.com/media/l41lFw057lAJcYWF2/giphy.gif",
      "https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif",
      "https://media.giphy.com/media/tXL4FHPSnVJ0A/giphy.gif",
      "https://media.giphy.com/media/13HgwGsXF0aiGY/giphy.gif"
    ];
    setAvatarGif(gifs[Math.floor(Math.random() * gifs.length)]);
  }, []);

  return (
    <header className="h-12 bg-black border-b border-tlx-border flex items-center justify-between px-4 select-none shrink-0 z-50">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
           <button onClick={onToggleSidebar} className="text-gray-400 hover:text-white md:hidden mr-1">
              <Menu size={20} />
           </button>
        )}
        <div className="w-8 h-8 rounded-full overflow-hidden border border-tlx-gold shadow-[0_0_10px_rgba(255,215,0,0.5)] bg-black">
           <img src={avatarGif || "https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif"} alt="Avatar" className="w-full h-full object-cover" />
        </div>
        <div className="flex flex-col justify-center">
          <h1 className="text-sm md:text-lg font-bold text-tlx-gold leading-none tracking-wider">
            TLX PRO
          </h1>
          <span className="text-[9px] md:text-[10px] text-gray-500 font-mono tracking-tight mt-0.5 hidden md:block">
             © Professional Audio Engineering Edition
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={onOpenHelp}
          className="text-xs text-blue-400 hover:underline hover:text-blue-300 transition-colors whitespace-nowrap font-bold hidden md:block"
        >
          HƯỚNG DẪN
        </button>
        
        <div className="h-4 w-px bg-gray-700 mx-1 hidden md:block"></div>

        <button onClick={onOpenAbout} className="text-gray-400 hover:text-white transition-colors" title="Settings / About">
          <Settings size={18} />
        </button>

        <div className="flex items-center gap-2 ml-2 hidden md:flex">
          <button className="p-1 hover:bg-red-900/50 hover:text-red-500 rounded transition-colors text-gray-400">
            <Settings size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};
