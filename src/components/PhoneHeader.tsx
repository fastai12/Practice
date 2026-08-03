import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, Key } from 'lucide-react';

interface PhoneHeaderProps {
  title?: string;
  isFrameView: boolean;
  onToggleFrameView: () => void;
  hasCustomKey?: boolean;
  onOpenApiKeyModal?: () => void;
}

export const PhoneHeader: React.FC<PhoneHeaderProps> = ({
  title = 'AI 배경화면 스튜디오',
  isFrameView,
  onToggleFrameView,
  hasCustomKey = false,
  onOpenApiKeyModal,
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
    <div className="bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800 text-zinc-100 sticky top-0 z-30 select-none">
      {/* Top Status Bar simulation */}
      <div className="flex justify-between items-center px-4 py-1.5 text-xs text-zinc-400 font-mono border-b border-zinc-800/50">
        <span className="font-semibold text-zinc-300">{currentTime || '09:41'}</span>
        
        {/* Camera / Island notch placeholder */}
        <div className="w-16 h-3.5 bg-black rounded-full border border-zinc-800 flex items-center justify-center gap-1">
          <div className="w-1.5 h-1.5 bg-zinc-800 rounded-full"></div>
          <div className="w-1 h-1 bg-blue-900 rounded-full"></div>
        </div>

        <div className="flex items-center gap-2">
          <Signal className="w-3 h-3 text-zinc-400" />
          <Wifi className="w-3 h-3 text-zinc-400" />
          <div className="flex items-center gap-1">
            <span className="text-[10px]">88%</span>
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* App Bar */}
      <div className="flex items-center justify-between px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-blue-500/20">
            9:16
          </div>
          <div>
            <h1 className="text-xs sm:text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
              {title}
            </h1>
            <p className="text-[10px] text-zinc-400">모바일 전용 폰 배경화면 AI</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenApiKeyModal}
            className={`text-[11px] px-2.5 py-1 rounded-xl border transition-all flex items-center gap-1 font-medium ${
              hasCustomKey
                ? 'bg-blue-600/10 text-blue-400 border-blue-500/30 hover:bg-blue-600/20'
                : 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60 hover:bg-zinc-700'
            }`}
            title="외장 API Key 관리 및 연결 테스트"
          >
            <Key className="w-3 h-3 text-blue-400" />
            <span>Key {hasCustomKey ? 'ON' : '관리'}</span>
          </button>

          <button
            onClick={onToggleFrameView}
            className="text-[11px] px-2.5 py-1 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/60 transition-all flex items-center gap-1"
            title="스마트폰 디스플레이 뷰 교체"
          >
            {isFrameView ? '📱 프레임 OFF' : '📱 프레임 ON'}
          </button>
        </div>
      </div>
    </div>
  );
};

