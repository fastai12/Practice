import React, { useState } from 'react';
import { Heart, Download, Search, Trash2, FolderHeart, Sparkles, Filter } from 'lucide-react';
import { WallpaperItem } from '../types';
import { WallpaperCard } from './WallpaperCard';

interface MyPageTabProps {
  wallpapers: WallpaperItem[];
  onPreview: (wallpaper: WallpaperItem) => void;
  onDownload: (wallpaper: WallpaperItem) => void;
  onRemix: (wallpaper: WallpaperItem) => void;
  onToggleFavorite: (wallpaper: WallpaperItem) => void;
  onDeleteWallpaper: (wallpaperId: string) => void;
  onClearAll: () => void;
  onNavigateToGenerate: () => void;
}

export const MyPageTab: React.FC<MyPageTabProps> = ({
  wallpapers,
  onPreview,
  onDownload,
  onRemix,
  onToggleFavorite,
  onDeleteWallpaper,
  onClearAll,
  onNavigateToGenerate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'favorites' | 'cinematic' | 'ghibli' | 'minimal'>('all');

  const totalGenerated = wallpapers.length;
  const totalFavorites = wallpapers.filter((w) => w.isFavorite).length;
  const totalDownloads = wallpapers.reduce((acc, curr) => acc + (curr.downloadsCount || 1), 0);

  const filteredWallpapers = wallpapers.filter((item) => {
    // Search query filter
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.styleLabel.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // Filter tabs
    if (filterTab === 'favorites') return item.isFavorite;
    if (filterTab === 'cinematic') return item.styleLabel.includes('시네마틱');
    if (filterTab === 'ghibli') return item.styleLabel.includes('지브리');
    if (filterTab === 'minimal') return item.styleLabel.includes('미니멀') || item.styleLabel.includes('파스텔');

    return true;
  });

  return (
    <div className="p-4 max-w-md mx-auto space-y-4 animate-fadeIn text-left">
      {/* MyPage Stats Header */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl space-y-3 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-1.5">
              <FolderHeart className="w-5 h-5 text-pink-500" />
              마이 보관함 (마이페이지)
            </h2>
            <p className="text-[10px] text-slate-400">
              자동 저장된 9:16 모바일 배경화면 수집함
            </p>
          </div>

          {wallpapers.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-[10px] text-slate-500 hover:text-red-400 flex items-center gap-1 p-1"
              title="전체 삭제"
            >
              <Trash2 className="w-3.5 h-3.5" /> 비우기
            </button>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
            <div className="text-lg font-bold text-violet-400">{totalGenerated}</div>
            <div className="text-[10px] text-slate-400">총 저장 배경</div>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
            <div className="text-lg font-bold text-pink-500">{totalFavorites}</div>
            <div className="text-[10px] text-slate-400">즐겨찾기 ❤️</div>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
            <div className="text-lg font-bold text-emerald-400">{totalDownloads}</div>
            <div className="text-[10px] text-slate-400">다운로드 수</div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="분위기, 키워드 검색..."
          className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
        />
      </div>

      {/* Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        {[
          { id: 'all', label: '전체' },
          { id: 'favorites', label: '즐겨찾기 ❤️' },
          { id: 'cinematic', label: '시네마틱' },
          { id: 'ghibli', label: '지브리 수채화' },
          { id: 'minimal', label: '파스텔/미니멀' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl border whitespace-nowrap text-[11px] transition-all ${
              filterTab === tab.id
                ? 'bg-violet-600 text-white border-violet-400 font-semibold'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid of Saved Wallpapers */}
      {filteredWallpapers.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 pt-1">
          {filteredWallpapers.map((item) => (
            <div key={item.id} className="relative group">
              <WallpaperCard
                wallpaper={item}
                onPreview={onPreview}
                onDownload={onDownload}
                onRemix={onRemix}
                onToggleFavorite={onToggleFavorite}
                isSavedInMyPage={true}
              />
              <button
                onClick={() => onDeleteWallpaper(item.id)}
                className="absolute top-2 left-2 z-20 p-1.5 rounded-full bg-black/60 hover:bg-red-600 text-slate-300 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                title="이 배경화면 삭제"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 mx-auto">
            <Sparkles className="w-6 h-6 text-violet-400" />
          </div>
          <h3 className="text-sm font-bold text-white">저장된 배경화면이 없습니다</h3>
          <p className="text-xs text-slate-400">
            원하는 분위기를 입력하고 나만의 9:16 모바일 배경화면을 생성해보세요!
          </p>
          <button
            onClick={onNavigateToGenerate}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs transition-colors shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            새 배경화면 만들기
          </button>
        </div>
      )}
    </div>
  );
};
