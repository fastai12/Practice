import React, { useState } from 'react';
import { X, Repeat, Sparkles, Wand2, ArrowRight } from 'lucide-react';
import { WallpaperItem } from '../types';

interface RemixModalProps {
  baseWallpaper: WallpaperItem | null;
  onClose: () => void;
  onConfirmRemix: (remixPrompt: string, style?: string, colorTone?: string) => void;
  isGenerating: boolean;
}

export const RemixModal: React.FC<RemixModalProps> = ({
  baseWallpaper,
  onClose,
  onConfirmRemix,
  isGenerating,
}) => {
  if (!baseWallpaper) return null;

  const [extraAtmosphere, setExtraAtmosphere] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('지브리 수채화');
  const [selectedColorTone, setSelectedColorTone] = useState('따뜻한 톤');

  const presetRemixIdeas = [
    '🌧️ 빗소리 들리는 밤 분위기로 변경',
    '❄️ 흰 눈이 소복이 내리는 겨울 밤',
    '🌅 분홍빛 노을과 보랏빛 하늘',
    '🎨 지브리 수채화 애니메이션 스타일',
    '🌌 몽환적인 은하수와 별빛 효과',
    '🖤 어둡고 차분한 미니멀 다크 모드',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPrompt = extraAtmosphere
      ? `${baseWallpaper.prompt}, ${extraAtmosphere}`
      : baseWallpaper.prompt;
    onConfirmRemix(finalPrompt, selectedStyle, selectedColorTone);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 animate-fadeIn select-none">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-600 to-violet-600 flex items-center justify-center text-white">
              <Repeat className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">배경화면 REMIX (리믹스)</h2>
              <p className="text-[10px] text-slate-400">기존 이미지를 바탕으로 4가지 새로운 버전 창작</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4 overflow-y-auto space-y-4 text-left">
          {/* Base Image Card */}
          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex items-center gap-3">
            <div className="w-16 h-24 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-700 relative">
              <img
                src={baseWallpaper.imageUrl}
                alt={baseWallpaper.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-1 right-1 text-[8px] bg-black/70 text-white px-1 rounded">
                9:16
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">{baseWallpaper.title}</div>
              <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
                "{baseWallpaper.prompt}"
              </p>
              <div className="mt-2 flex items-center gap-1">
                <span className="text-[9px] bg-violet-950 text-violet-300 px-2 py-0.5 rounded-full border border-violet-800/60">
                  {baseWallpaper.styleLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Prompt / Atmosphere modification */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center gap-1">
              <Wand2 className="w-3.5 h-3.5 text-pink-400" />
              추가하고 싶은 분위기 / 요소
            </label>
            <textarea
              value={extraAtmosphere}
              onChange={(e) => setExtraAtmosphere(e.target.value)}
              placeholder="예: 눈이 내리는 겨울 밤으로 변경, 노을빛 핑크 톤 추가, 사이버네온 스타일"
              className="w-full h-20 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 transition-colors resize-none"
            />
          </div>

          {/* Quick Remix Ideas */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
              💡 인기 REMIX 추천 키워드
            </label>
            <div className="flex flex-wrap gap-1.5">
              {presetRemixIdeas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => setExtraAtmosphere(idea.replace(/^[\u{1F300}-\u{1F9FF}]\s*/u, ''))}
                  className="text-[10px] bg-slate-800/80 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>

          {/* Style selector */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
              🎨 리믹스 화풍 스타일
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: '지브리 수채화', desc: '따뜻한 애니 감성' },
                { label: '시네마틱 사진', desc: '고화질 실사 스타일' },
                { label: '파스텔 미니멀', desc: '몽환적 색감' },
                { label: '사이버 네온', desc: '화려한 야경 네온' },
              ].map((st) => (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => setSelectedStyle(st.label)}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    selectedStyle === st.label
                      ? 'bg-pink-950/80 border-pink-500 text-white font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-xs">{st.label}</div>
                  <div className="text-[9px] opacity-70">{st.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Submit CTA */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-pink-900/30 transition-all disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  REMIX 4가지 버전 생성 중...
                </>
              ) : (
                <>
                  <Repeat className="w-4 h-4" />
                  리믹스 4가지 배경화면 생성하기
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
