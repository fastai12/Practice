import React, { useState } from 'react';
import { Sparkles, Wand2, RefreshCw, Smartphone, Layers, ChevronRight } from 'lucide-react';
import { WallpaperItem } from '../types';
import { WallpaperCard } from './WallpaperCard';

interface GenerateTabProps {
  onGenerate: (prompt: string, style?: string, colorTone?: string) => void;
  isGenerating: boolean;
  generatedWallpapers: WallpaperItem[];
  onPreview: (wallpaper: WallpaperItem) => void;
  onDownload: (wallpaper: WallpaperItem) => void;
  onRemix: (wallpaper: WallpaperItem) => void;
  onToggleFavorite: (wallpaper: WallpaperItem) => void;
}

export const GenerateTab: React.FC<GenerateTabProps> = ({
  onGenerate,
  isGenerating,
  generatedWallpapers,
  onPreview,
  onDownload,
  onRemix,
  onToggleFavorite,
}) => {
  const [prompt, setPrompt] = useState('비오는 서정적인 도시 풍경');
  const [selectedStyle, setSelectedStyle] = useState('전체');
  const [selectedColorTone, setSelectedColorTone] = useState('전체');

  const presetMoods = [
    '🌧️ 비오는 서정적인 도시 풍경',
    '🌇 분홍빛 노을이 지는 에메랄드 바다',
    '🌌 몽환적인 은하수와 별이 쏟아지는 밤하늘',
    '🌲 깊은 안개가 자욱한 신비로운 숲속',
    '🐱 햇살이 비치는 창가 포근한 고양이',
    '🎆 사이버펑크 네온 빛 비에 적신 골목',
    '☕ 차분한 카페 창가와 빗방울 보케',
  ];

  const styleOptions = [
    '전체',
    '시네마틱 사진',
    '지브리 애니',
    '파스텔 미니멀',
    '사이버 네온',
    '수채화 일러스트',
  ];

  const colorToneOptions = [
    '전체',
    '따뜻한 웜톤 🌅',
    '차분한 쿨톤 🌃',
    '파스텔 드림 🌸',
    '다크 모노 🖤',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onGenerate(
      prompt.trim(),
      selectedStyle !== '전체' ? selectedStyle : undefined,
      selectedColorTone !== '전체' ? selectedColorTone : undefined
    );
  };

  return (
    <div className="p-4 max-w-md mx-auto space-y-5 animate-fadeIn">
      {/* Hero Banner */}
      <div className="relative rounded-3xl p-5 bg-gradient-to-br from-violet-950 via-slate-900 to-indigo-950 border border-violet-800/40 shadow-xl overflow-hidden text-left">
        <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-600/10 rounded-full blur-2xl"></div>

        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300 text-[11px] font-medium">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>9:16 모바일 전용 AI 생성기</span>
          </div>

          <h2 className="text-xl font-bold text-white tracking-tight leading-snug">
            원하는 감성을 말해보세요 <br />
            <span className="bg-gradient-to-r from-violet-400 via-pink-300 to-amber-200 bg-clip-text text-transparent">
              4가지 배경화면
            </span>
            이 완성됩니다
          </h2>

          <p className="text-xs text-slate-300 leading-relaxed pt-1">
            스마트폰 잠금화면에 딱 맞는 9:16 세로비율 화풍 4가지를 동시에 생성하고, 마이페이지에 자동 저장됩니다.
          </p>
        </div>
      </div>

      {/* Main Prompt Form */}
      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-3xl space-y-3 shadow-lg">
          <label className="block text-xs font-bold text-slate-200 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Wand2 className="w-4 h-4 text-violet-400" />
              배경화면 분위기 설명 (한글)
            </span>
            <button
              type="button"
              onClick={() => {
                const random = presetMoods[Math.floor(Math.random() * presetMoods.length)];
                setPrompt(random.replace(/^[\u{1F300}-\u{1F9FF}]\s*/u, ''));
              }}
              className="text-[10px] text-violet-400 hover:text-violet-300 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> 랜더믹 추천
            </button>
          </label>

          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="예: 비오는 서정적인 도시 풍경, 노을빛 바다, 몽환적인 밤하늘"
              className="w-full h-24 bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors resize-none leading-relaxed"
            />
          </div>

          {/* Quick Preset Chips */}
          <div>
            <div className="text-[11px] font-medium text-slate-400 mb-2">
              💡 추천 분위기 키워드
            </div>
            <div className="flex flex-wrap gap-1.5">
              {presetMoods.map((preset) => {
                const cleanText = preset.replace(/^[\u{1F300}-\u{1F9FF}]\s*/u, '');
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPrompt(cleanText)}
                    className={`text-[10px] px-2.5 py-1 rounded-xl border transition-all ${
                      prompt === cleanText
                        ? 'bg-violet-600 text-white border-violet-400 font-semibold shadow-sm'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Style & Color Filters */}
          <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-medium block mb-1">
                화풍 스타일
              </span>
              <select
                value={selectedStyle}
                onChange={(e) => setSelectedStyle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-2 focus:outline-none focus:border-violet-500"
              >
                {styleOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-medium block mb-1">
                색감 / 톤
              </span>
              <select
                value={selectedColorTone}
                onChange={(e) => setSelectedColorTone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-2 focus:outline-none focus:border-violet-500"
              >
                {colorToneOptions.map((ct) => (
                  <option key={ct} value={ct}>
                    {ct}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Generate CTA Button */}
        <button
          type="submit"
          disabled={isGenerating || !prompt.trim()}
          className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-bold text-sm shadow-xl shadow-violet-950/50 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <Sparkles className="w-5 h-5 animate-spin" />
              9:16 배경화면 4가지 버전 생성 중...
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              9:16 배경화면 4가지 생성하기
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Loading Progress Feedback */}
      {isGenerating && (
        <div className="bg-slate-900 border border-violet-800/40 p-5 rounded-3xl space-y-3 text-center animate-pulse shadow-lg">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-600 flex items-center justify-center text-white mx-auto shadow-md">
            <Sparkles className="w-6 h-6 animate-spin" />
          </div>
          <h3 className="text-sm font-bold text-white">
            "{prompt}" 9:16 배경화면 생성 중
          </h3>
          <p className="text-xs text-slate-400">
            시네마틱 사진, 지브리 수채화, 파스텔 미니멀, 사이버 네온 4가지 화풍 조율 중입니다.
          </p>

          <div className="space-y-1.5 text-[11px] text-slate-300 pt-2 text-left bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 text-emerald-400">
              <span>✓</span> 분위기 키워드 심층 분석 완료
            </div>
            <div className="flex items-center gap-2 text-violet-300">
              <span className="animate-spin">⏳</span> 9:16 모바일 세로 프레임 구도 및 조명 생성 중...
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span>○</span> 마이페이지 자동 저장 준비
            </div>
          </div>
        </div>
      )}

      {/* Results Section (4 Wallpaper Grid) */}
      {generatedWallpapers.length > 0 && !isGenerating && (
        <div className="space-y-3 pt-2 text-left">
          <div className="flex justify-between items-center px-1">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-violet-400" />
                생성된 4가지 배경화면
              </h3>
              <p className="text-[10px] text-slate-400">
                이미지를 탭하여 잠금화면 전체화면을 테스트하세요
              </p>
            </div>

            <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800/60">
              마이페이지 자동 저장됨
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {generatedWallpapers.map((item) => (
              <WallpaperCard
                key={item.id}
                wallpaper={item}
                onPreview={onPreview}
                onDownload={onDownload}
                onRemix={onRemix}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
