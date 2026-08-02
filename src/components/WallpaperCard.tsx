import React from 'react';
import { Maximize2, Download, Repeat, Heart, Check } from 'lucide-react';
import { WallpaperItem } from '../types';

interface WallpaperCardProps {
  wallpaper: WallpaperItem;
  onPreview: (wallpaper: WallpaperItem) => void;
  onDownload: (wallpaper: WallpaperItem) => void;
  onRemix: (wallpaper: WallpaperItem) => void;
  onToggleFavorite: (wallpaper: WallpaperItem) => void;
  isSavedInMyPage?: boolean;
}

export const WallpaperCard: React.FC<WallpaperCardProps> = ({
  wallpaper,
  onPreview,
  onDownload,
  onRemix,
  onToggleFavorite,
  isSavedInMyPage = true,
}) => {
  return (
    <div className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl transition-all duration-300 hover:border-violet-500/50 hover:shadow-violet-900/20 flex flex-col">
      {/* 9:16 Vertical Aspect Ratio Container */}
      <div 
        className="relative w-full aspect-[9/16] bg-slate-950 overflow-hidden cursor-pointer"
        onClick={() => onPreview(wallpaper)}
      >
        <img
          src={wallpaper.imageUrl}
          alt={wallpaper.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex justify-between items-center z-10 pointer-events-none">
          <span className="text-[10px] font-medium bg-black/60 backdrop-blur-md text-slate-200 px-2 py-0.5 rounded-full border border-white/10 shadow-sm">
            {wallpaper.styleLabel}
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(wallpaper);
            }}
            className={`pointer-events-auto p-1.5 rounded-full backdrop-blur-md border transition-all ${
              wallpaper.isFavorite
                ? 'bg-pink-600/90 text-white border-pink-400'
                : 'bg-black/50 text-slate-300 border-white/10 hover:bg-black/80 hover:text-white'
            }`}
            title="즐겨찾기"
          >
            <Heart className={`w-3.5 h-3.5 ${wallpaper.isFavorite ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Lockscreen clock overlay hint */}
        <div className="absolute top-8 left-0 right-0 text-center pointer-events-none opacity-40 group-hover:opacity-80 transition-opacity">
          <div className="text-xl font-light tracking-tight text-white/90 drop-shadow-md">
            12:45
          </div>
          <div className="text-[9px] text-white/70">8월 2일 토요일</div>
        </div>

        {/* Hover / Tap Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 gap-2">
          <div className="text-xs font-bold text-white line-clamp-1 drop-shadow-sm">
            {wallpaper.title}
          </div>
          <p className="text-[10px] text-slate-300 line-clamp-2 leading-relaxed">
            "{wallpaper.prompt}"
          </p>

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPreview(wallpaper);
              }}
              className="flex items-center justify-center gap-1 bg-violet-600 hover:bg-violet-500 text-white py-1.5 px-2 rounded-lg text-[10px] font-semibold transition-colors shadow-sm"
              title="전체화면 미리보기"
            >
              <Maximize2 className="w-3 h-3" />
              미리보기
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDownload(wallpaper);
              }}
              className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-100 py-1.5 px-2 rounded-lg text-[10px] font-semibold transition-colors border border-slate-700"
              title="다운로드"
            >
              <Download className="w-3 h-3 text-emerald-400" />
              저장
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemix(wallpaper);
              }}
              className="flex items-center justify-center gap-1 bg-pink-600 hover:bg-pink-500 text-white py-1.5 px-2 rounded-lg text-[10px] font-semibold transition-colors shadow-sm"
              title="REMIX 변형 생성"
            >
              <Repeat className="w-3 h-3" />
              REMIX
            </button>
          </div>
        </div>
      </div>

      {/* Card Footer Info */}
      <div className="p-2.5 bg-slate-900 border-t border-slate-800 flex justify-between items-center text-slate-400 text-[11px]">
        <div className="truncate pr-2 font-medium text-slate-200">
          {wallpaper.title}
        </div>
        {isSavedInMyPage && (
          <span className="flex items-center gap-0.5 text-[9px] text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/50 shrink-0">
            <Check className="w-2.5 h-2.5" /> 마이페이지
          </span>
        )}
      </div>
    </div>
  );
};
