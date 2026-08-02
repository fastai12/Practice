import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';

interface PhoneHeaderProps {
  title?: string;
  isFrameView: boolean;
  onToggleFrameView: () => void;
}

export const PhoneHeader: React.FC<PhoneHeaderProps> = ({
  title = 'AI 배경화면 스튜디오',
  isFrameView,
  onToggleFrameView,
}) => {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100 sticky top-0 z-30 select-none">
      {/* Top Status Bar simulation */}
      <div className="flex justify-between items-center px-4 py-1.5 text-xs text-slate-400 font-mono border-b border-slate-800/50">
        <span className="font-semibold text-slate-300">{currentTime || '09:41'}</span>
        
        {/* Camera / Island notch placeholder */}
        <div className="w-16 h-3.5 bg-black rounded-full border border-slate-800 flex items-center justify-center gap-1">
          <div className="w-1.5 h-1.5 bg-slate-800 rounded-full"></div>
          <div className="w-1 h-1 bg-blue-900 rounded-full"></div>
        </div>

        <div className="flex items-center gap-2">
          <Signal className="w-3 h-3 text-slate-400" />
          <Wifi className="w-3 h-3 text-slate-400" />
          <div className="flex items-center gap-1">
            <span className="text-[10px]">88%</span>
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* App Bar */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-violet-600 via-indigo-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-violet-500/20">
            9:16
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">{title}</h1>
            <p className="text-[10px] text-slate-400">모바일 전용 폰 배경화면 AI</p>
          </div>
        </div>

        <button
          onClick={onToggleFrameView}
          className="text-xs px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-all flex items-center gap-1"
          title="스마트폰 디스플레이 뷰 교체"
        >
          {isFrameView ? '📱 프레임 OFF' : '📱 스마트폰 프레임 ON'}
        </button>
      </div>
    </div>
  );
};
