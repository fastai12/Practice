import React from 'react';
import { Compass, Sparkles, Repeat, Maximize2, Flame } from 'lucide-react';
import { WallpaperItem } from '../types';

interface ExploreTabProps {
  onSelectPromptToGenerate: (prompt: string, style?: string) => void;
  onPreview: (wallpaper: WallpaperItem) => void;
  onRemix: (wallpaper: WallpaperItem) => void;
  sampleWallpapers: WallpaperItem[];
}

export const ExploreTab: React.FC<ExploreTabProps> = ({
  onSelectPromptToGenerate,
  onPreview,
  onRemix,
  sampleWallpapers,
}) => {
  const trendingThemes = [
    {
      title: '🌧️ 비오는 서정적인 도시',
      prompt: '비오는 서정적인 도시 풍경, 젖은 도로 위 네온 반영, 감성적인 잠금화면',
      style: '시네마틱 사진',
      badge: 'HOT 🔥',
      image: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: '🌿 지브리 애니 여름 숲속',
      prompt: '햇살이 나뭇잎 사이로 비치는 지브리 수채화 풍의 비밀 숲속',
      style: '지브리 수채화',
      badge: 'BEST ⭐',
      image: 'https://images.unsplash.com/photo-1511497584788-8767611136f6?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: '🌅 핑크 노을빛 잔잔한 바다',
      prompt: '분홍빛과 보랏빛 노을이 그라데이션으로 지는 에메랄드 해변',
      style: '파스텔 미니멀',
      badge: 'NEW ✨',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: '🌌 별빛 가득 심야 다락방',
      prompt: '창밖으로 은하수 별빛이 쏟아지는 차분한 밤하늘과 고양이',
      style: '미니멀 감성',
      badge: '추천 💖',
      image: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80',
    },
  ];

  return (
    <div className="p-4 max-w-md mx-auto space-y-5 animate-fadeIn text-left">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl space-y-1 shadow-lg">
        <h2 className="text-base font-bold text-white flex items-center gap-1.5">
          <Compass className="w-5 h-5 text-amber-400" />
          인기 감성 테마 둘러보기
        </h2>
        <p className="text-[11px] text-slate-400">
          원클릭으로 인기 프롬프트를 불러와 나만의 9:16 배경화면을 리믹스해보세요
        </p>
      </div>

      {/* Trending Themes Cards */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-slate-200 flex items-center gap-1">
          <Flame className="w-4 h-4 text-orange-500" />
          실시간 인기 배경 테마 Top 4
        </div>

        <div className="space-y-2.5">
          {trendingThemes.map((theme) => (
            <div
              key={theme.title}
              className="bg-slate-900 border border-slate-800 hover:border-violet-500/50 p-3 rounded-2xl flex items-center gap-3 transition-all shadow-md group"
            >
              <div className="w-16 h-24 rounded-xl overflow-hidden bg-slate-950 shrink-0 relative">
                <img
                  src={theme.image}
                  alt={theme.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <span className="absolute top-1 left-1 text-[8px] font-bold bg-pink-600 text-white px-1 rounded">
                  {theme.badge}
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <h4 className="text-xs font-bold text-white truncate">{theme.title}</h4>
                <p className="text-[10px] text-slate-400 line-clamp-2">
                  "{theme.prompt}"
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onSelectPromptToGenerate(theme.prompt, theme.style)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-semibold transition-colors"
                  >
                    <Sparkles className="w-3 h-3" />
                    이 테마로 생성하기
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Wallpapers Showcase */}
      <div className="space-y-3 pt-2">
        <div className="text-xs font-bold text-slate-200">
          ✨ 대표 샘플 배경화면
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {sampleWallpapers.map((sp) => (
            <div
              key={sp.id}
              className="relative aspect-[9/16] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 cursor-pointer group"
              onClick={() => onPreview(sp)}
            >
              <img
                src={sp.imageUrl}
                alt={sp.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-2.5 flex flex-col justify-end">
                <span className="text-[9px] bg-violet-950 text-violet-300 px-1.5 py-0.5 rounded w-fit mb-0.5">
                  {sp.styleLabel}
                </span>
                <div className="text-xs font-bold text-white truncate">{sp.title}</div>
                <div className="flex gap-1 pt-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPreview(sp);
                    }}
                    className="p-1 rounded bg-black/60 text-white hover:bg-violet-600 transition-colors"
                    title="미리보기"
                  >
                    <Maximize2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemix(sp);
                    }}
                    className="p-1 rounded bg-black/60 text-white hover:bg-pink-600 transition-colors"
                    title="REMIX"
                  >
                    <Repeat className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
