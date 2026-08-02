import React, { useState, useEffect } from 'react';
import { X, Download, Repeat, Eye, EyeOff, Heart, Clock, Calendar, CloudRain, ShieldCheck } from 'lucide-react';
import { WallpaperItem, PhoneOverlayConfig } from '../types';

interface FullScreenPreviewModalProps {
  wallpaper: WallpaperItem | null;
  onClose: () => void;
  onDownload: (wallpaper: WallpaperItem, withOverlay?: boolean) => void;
  onRemix: (wallpaper: WallpaperItem) => void;
  onToggleFavorite: (wallpaper: WallpaperItem) => void;
}

export const FullScreenPreviewModal: React.FC<FullScreenPreviewModalProps> = ({
  wallpaper,
  onClose,
  onDownload,
  onRemix,
  onToggleFavorite,
}) => {
  if (!wallpaper) return null;

  const [overlayConfig, setOverlayConfig] = useState<PhoneOverlayConfig>({
    showOverlay: true,
    clockFont: 'modern',
    clockColor: '#ffffff',
    clockSize: 'md',
    showBattery: true,
    batteryLevel: 88,
    showWidgets: true,
    widgetStyle: 'glass',
    customLockText: '오늘 하루도 행복하게 ✨',
  });

  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [activeTab, setActiveTab] = useState<'preview' | 'customize'>('preview');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);

      const months = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
      const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
      setCurrentDate(`${months[now.getMonth()]} ${now.getDate()}일 ${days[now.getDay()]}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getClockFontClass = (font: PhoneOverlayConfig['clockFont']) => {
    switch (font) {
      case 'serif':
        return 'font-serif font-light';
      case 'digital':
        return 'font-mono font-bold tracking-widest';
      case 'handwriting':
        return 'font-cursive italic';
      default:
        return 'font-sans font-extralight tracking-tight';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-between overflow-hidden animate-fadeIn select-none">
      {/* Top Header Bar */}
      <div className="w-full max-w-md px-4 py-3 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent z-20">
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-white transition-colors"
            title="닫기"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="text-left">
            <h2 className="text-sm font-bold text-white truncate max-w-[180px]">
              {wallpaper.title}
            </h2>
            <span className="text-[10px] text-slate-400">9:16 잠금화면 시뮬레이터</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleFavorite(wallpaper)}
            className={`p-2 rounded-full border transition-all ${
              wallpaper.isFavorite
                ? 'bg-pink-600 text-white border-pink-500'
                : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
            }`}
            title="즐겨찾기"
          >
            <Heart className={`w-4 h-4 ${wallpaper.isFavorite ? 'fill-white' : ''}`} />
          </button>

          <button
            onClick={() =>
              setOverlayConfig((prev) => ({ ...prev, showOverlay: !prev.showOverlay }))
            }
            className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-white border border-slate-700 transition-colors flex items-center gap-1 text-xs"
            title="잠금화면 오버레이 토글"
          >
            {overlayConfig.showOverlay ? (
              <Eye className="w-4 h-4 text-violet-400" />
            ) : (
              <EyeOff className="w-4 h-4 text-slate-400" />
            )}
          </button>
        </div>
      </div>

      {/* Main Lock Screen Display Container (Exact 9:16 vertical ratio) */}
      <div className="relative w-full max-w-[360px] aspect-[9/16] my-auto bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800/80 flex flex-col justify-between">
        {/* Background Image */}
        <img
          src={wallpaper.imageUrl}
          alt={wallpaper.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Lock Screen UI Overlay */}
        {overlayConfig.showOverlay && (
          <div className="relative z-10 flex flex-col justify-between h-full p-6 text-white text-center pointer-events-none drop-shadow-lg">
            {/* Top Status Bar Notch */}
            <div className="flex justify-between items-center text-[11px] font-medium text-white/90 px-1 pt-1">
              <span>09:41</span>
              <div className="w-20 h-4 bg-black/80 rounded-full border border-white/10 flex items-center justify-center gap-1">
                <div className="w-2 h-2 rounded-full bg-slate-800"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-900"></div>
              </div>
              <span>88% ⚡</span>
            </div>

            {/* Lock Screen Clock & Date */}
            <div className="mt-8 flex flex-col items-center">
              <div className="text-xs font-medium tracking-wide text-white/90 drop-shadow mb-1">
                {currentDate}
              </div>

              <div
                className={`text-6xl ${getClockFontClass(
                  overlayConfig.clockFont
                )} drop-shadow-xl`}
                style={{ color: overlayConfig.clockColor }}
              >
                {currentTime || '12:45'}
              </div>

              {/* Widgets Box */}
              {overlayConfig.showWidgets && (
                <div className="mt-4 flex items-center justify-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15 text-xs">
                  <div className="flex items-center gap-1 text-slate-200">
                    <CloudRain className="w-4 h-4 text-sky-400" />
                    <span>21°C</span>
                  </div>
                  <span className="text-white/30">|</span>
                  <div className="flex items-center gap-1 text-slate-200">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    <span>일정 2개</span>
                  </div>
                </div>
              )}

              {/* Custom Lock Screen Message */}
              {overlayConfig.customLockText && (
                <div className="mt-3 text-xs bg-white/10 backdrop-blur-lg px-3 py-1 rounded-full border border-white/20 text-white/90">
                  {overlayConfig.customLockText}
                </div>
              )}
            </div>

            {/* Bottom Lock Screen Icons (Flashlight & Camera) */}
            <div className="mb-4 flex items-center justify-between px-2">
              <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white text-xs">
                🔦
              </div>
              <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white text-xs">
                📷
              </div>
            </div>
          </div>
        )}

        {/* Home Indicator Line */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/70 rounded-full z-20 pointer-events-none"></div>
      </div>

      {/* Bottom Action Bar */}
      <div className="w-full max-w-md bg-slate-900/90 border-t border-slate-800 p-4 z-20 backdrop-blur-xl flex flex-col gap-3">
        {/* Customizer Toggles */}
        <div className="flex items-center justify-between bg-slate-950 p-2 rounded-xl border border-slate-800 text-xs text-slate-300">
          <span className="font-semibold text-slate-200">시계 폰트:</span>
          <div className="flex gap-1">
            {(['modern', 'serif', 'digital', 'handwriting'] as const).map((font) => (
              <button
                key={font}
                onClick={() => setOverlayConfig((prev) => ({ ...prev, clockFont: font }))}
                className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
                  overlayConfig.clockFont === font
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {font === 'modern' ? '모던' : font === 'serif' ? '명조' : font === 'digital' ? '디지털' : '손글씨'}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onDownload(wallpaper)}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all text-xs"
          >
            <Download className="w-4 h-4" />
            9:16 고화질 다운로드
          </button>

          <button
            onClick={() => {
              onClose();
              onRemix(wallpaper);
            }}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-500 hover:to-violet-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all text-xs"
          >
            <Repeat className="w-4 h-4" />
            이 이미지 REMIX하기
          </button>
        </div>

        <div className="flex justify-between items-center text-[10px] text-slate-400 px-1">
          <span className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3 h-3" /> 마이페이지에 자동 저장됨
          </span>
          <span>원본 해상도: 1080 x 1920</span>
        </div>
      </div>
    </div>
  );
};
