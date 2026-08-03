import React, { useState, useEffect } from 'react';
import { WallpaperItem, TabType } from './types';
import { SAMPLE_WALLPAPERS, createAestheticWallpaperDataUrl } from './data/initialWallpapers';
import { PhoneHeader } from './components/PhoneHeader';
import { PhoneTabBar } from './components/PhoneTabBar';
import { GenerateTab } from './components/GenerateTab';
import { MyPageTab } from './components/MyPageTab';
import { RemixModal } from './components/RemixModal';
import { FullScreenPreviewModal } from './components/FullScreenPreviewModal';
import { ExploreTab } from './components/ExploreTab';
import { ApiKeyModal } from './components/ApiKeyModal';
import { decryptApiKey, EncryptedPayload } from './utils/crypto';

export default function App() {
  const [wallpapers, setWallpapers] = useState<WallpaperItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ai_mobile_wallpapers');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse saved wallpapers:', e);
        }
      }
    }
    return SAMPLE_WALLPAPERS;
  });

  const [generatedWallpapers, setGeneratedWallpapers] = useState<WallpaperItem[]>(SAMPLE_WALLPAPERS);
  const [activeTab, setActiveTab] = useState<TabType>('generate');
  const [isGenerating, setIsGenerating] = useState(false);

  // External API Key State
  const [apiKey, setApiKey] = useState<string>('');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);

  // Auto restore encrypted API key from LocalStorage on mount
  useEffect(() => {
    const loadEncryptedKey = async () => {
      const storedEncrypted = localStorage.getItem('lumina_encrypted_api_key');
      if (storedEncrypted) {
        try {
          const payload: EncryptedPayload = JSON.parse(storedEncrypted);
          const decrypted = await decryptApiKey(payload, 'LUMINA_DEFAULT_SECURE_KEY_2026');
          if (decrypted) {
            setApiKey(decrypted);
          }
        } catch (e) {
          console.warn('Could not auto-decrypt stored key:', e);
        }
      }
    };
    loadEncryptedKey();
  }, []);

  // Modals state
  const [previewWallpaper, setPreviewWallpaper] = useState<WallpaperItem | null>(null);
  const [remixWallpaper, setRemixWallpaper] = useState<WallpaperItem | null>(null);

  // Phone Frame simulator view toggle
  const [isFrameView, setIsFrameView] = useState(false);

  // Save wallpapers to localStorage automatically whenever set
  useEffect(() => {
    try {
      localStorage.setItem('ai_mobile_wallpapers', JSON.stringify(wallpapers));
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  }, [wallpapers]);

  // Test API Key connection
  const handleTestConnection = async (testKey?: string) => {
    const keyToUse = testKey !== undefined ? testKey : apiKey;
    const response = await fetch('/api/test-key', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(keyToUse ? { 'x-gemini-api-key': keyToUse } : {}),
      },
      body: JSON.stringify({ apiKey: keyToUse }),
    });

    return await response.json();
  };

  // Main generator function
  const handleGenerate = async (promptText: string, style?: string, colorTone?: string) => {
    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-wallpapers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'x-gemini-api-key': apiKey } : {}),
        },
        body: JSON.stringify({
          prompt: promptText,
          style,
          colorMood: colorTone,
          apiKey: apiKey || undefined,
        }),
      });

      const data = await response.json();

      if (data.success && Array.isArray(data.wallpapers) && data.wallpapers.length > 0) {
        const newItems: WallpaperItem[] = data.wallpapers;
        setGeneratedWallpapers(newItems);

        // Automatically save to MyPage
        setWallpapers((prev) => {
          const existingIds = new Set(prev.map((w) => w.id));
          const toAdd = newItems.filter((w) => !existingIds.has(w.id));
          return [...toAdd, ...prev];
        });
      } else {
        throw new Error(data.error || '배경화면 생성 실패');
      }
    } catch (err) {
      console.warn('API call fallback to local aesthetic canvas generator:', err);

      // Fallback 4 9:16 wallpapers using client aesthetic canvas renderer
      const fallbackItems: WallpaperItem[] = [
        { label: '시네마틱 사진', title: `${promptText} - 시네마틱` },
        { label: '지브리 수채화', title: `${promptText} - 수채화` },
        { label: '파스텔 미니멀', title: `${promptText} - 파스텔` },
        { label: '사이버 네온', title: `${promptText} - 사이버` },
      ].map((cfg, idx) => {
        const imgUrl = createAestheticWallpaperDataUrl(promptText, idx, cfg.label);
        return {
          id: `fallback-${Date.now()}-${idx + 1}`,
          title: cfg.title,
          styleLabel: cfg.label,
          prompt: promptText,
          detailedPrompt: `${promptText}, ${cfg.label} style 9:16 mobile wallpaper`,
          imageUrl: imgUrl || SAMPLE_WALLPAPERS[idx % SAMPLE_WALLPAPERS.length].imageUrl,
          aspectRatio: '9:16' as const,
          createdAt: new Date().toISOString(),
          isFavorite: false,
          downloadsCount: 1,
          tags: [promptText.slice(0, 6), cfg.label],
          colorPalette: ['#1e1b4b', '#7c3aed', '#ec4899', '#38bdf8'],
        };
      });

      setGeneratedWallpapers(fallbackItems);

      // Auto save to MyPage
      setWallpapers((prev) => [...fallbackItems, ...prev]);
    } finally {
      setIsGenerating(false);
    }
  };

  // REMIX action
  const handleConfirmRemix = async (remixPrompt: string, style?: string, colorTone?: string) => {
    if (!remixWallpaper) return;
    const baseImg = remixWallpaper.imageUrl;
    setRemixWallpaper(null);
    setActiveTab('generate');

    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-wallpapers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'x-gemini-api-key': apiKey } : {}),
        },
        body: JSON.stringify({
          prompt: remixPrompt,
          style,
          colorMood: colorTone,
          remixBasePrompt: remixWallpaper.prompt,
          remixBaseImageUrl: baseImg.startsWith('data:image') ? baseImg : undefined,
          apiKey: apiKey || undefined,
        }),
      });

      const data = await response.json();

      if (data.success && Array.isArray(data.wallpapers) && data.wallpapers.length > 0) {
        const newItems: WallpaperItem[] = data.wallpapers;
        setGeneratedWallpapers(newItems);

        // Save remixed images automatically to MyPage
        setWallpapers((prev) => {
          const existingIds = new Set(prev.map((w) => w.id));
          const toAdd = newItems.filter((w) => !existingIds.has(w.id));
          return [...toAdd, ...prev];
        });
      } else {
        throw new Error('리믹스 생성 실패');
      }
    } catch (e) {
      console.warn('Remix fallback generation:', e);
      // Fallback
      handleGenerate(remixPrompt, style, colorTone);
    } finally {
      setIsGenerating(false);
    }
  };

  // Toggle favorite
  const handleToggleFavorite = (wallpaper: WallpaperItem) => {
    setWallpapers((prev) =>
      prev.map((w) => (w.id === wallpaper.id ? { ...w, isFavorite: !w.isFavorite } : w))
    );

    setGeneratedWallpapers((prev) =>
      prev.map((w) => (w.id === wallpaper.id ? { ...w, isFavorite: !w.isFavorite } : w))
    );

    if (previewWallpaper && previewWallpaper.id === wallpaper.id) {
      setPreviewWallpaper((prev) => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
    }
  };

  // Download Image Helper
  const handleDownload = (wallpaper: WallpaperItem) => {
    // Increase download count
    setWallpapers((prev) =>
      prev.map((w) =>
        w.id === wallpaper.id ? { ...w, downloadsCount: (w.downloadsCount || 0) + 1 } : w
      )
    );

    const a = document.createElement('a');
    a.href = wallpaper.imageUrl;
    a.download = `Wallpaper_9x16_${wallpaper.title.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Delete wallpaper from MyPage
  const handleDeleteWallpaper = (wallpaperId: string) => {
    setWallpapers((prev) => prev.filter((w) => w.id !== wallpaperId));
  };

  // Clear all from MyPage
  const handleClearAll = () => {
    if (confirm('마이페이지의 모든 저장된 배경화면을 삭제하시겠습니까?')) {
      setWallpapers([]);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Outer wrapper: Full mobile screen vs Phone frame mockup */}
      <div
        className={`w-full max-w-md min-h-screen flex flex-col bg-zinc-950 text-zinc-100 relative shadow-2xl transition-all duration-300 ${
          isFrameView
            ? 'my-6 rounded-[40px] border-[8px] border-zinc-800 shadow-2xl shadow-blue-950/40 overflow-hidden min-h-[840px] max-h-[920px]'
            : 'min-h-screen'
        }`}
      >
        {/* Top Header */}
        <PhoneHeader
          title="모바일 배경화면 AI"
          isFrameView={isFrameView}
          onToggleFrameView={() => setIsFrameView(!isFrameView)}
          hasCustomKey={Boolean(apiKey)}
          onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        />

        {/* Scrollable Main Content Body */}
        <main className="flex-1 overflow-y-auto pb-4 scrollbar-thin scrollbar-thumb-zinc-800">
          {activeTab === 'generate' && (
            <GenerateTab
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              generatedWallpapers={generatedWallpapers}
              onPreview={(item) => setPreviewWallpaper(item)}
              onDownload={handleDownload}
              onRemix={(item) => setRemixWallpaper(item)}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {activeTab === 'mypage' && (
            <MyPageTab
              wallpapers={wallpapers}
              onPreview={(item) => setPreviewWallpaper(item)}
              onDownload={handleDownload}
              onRemix={(item) => setRemixWallpaper(item)}
              onToggleFavorite={handleToggleFavorite}
              onDeleteWallpaper={handleDeleteWallpaper}
              onClearAll={handleClearAll}
              onNavigateToGenerate={() => setActiveTab('generate')}
            />
          )}

          {activeTab === 'remix' && (
            <div className="p-4 space-y-4">
              <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl text-left shadow-lg">
                <h2 className="text-base font-bold text-white">REMIX (리믹스) 보관함</h2>
                <p className="text-xs text-zinc-400 mt-1">
                  리믹스하고 싶은 배경화면을 선택하세요. 4가지 새로운 화풍과 색감으로 재탄생합니다.
                </p>
              </div>

              {wallpapers.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 text-left">
                  {wallpapers.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setRemixWallpaper(item)}
                      className="cursor-pointer group relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 p-2 hover:border-blue-500 transition-colors shadow-md"
                    >
                      <div className="aspect-[9/16] rounded-xl overflow-hidden bg-zinc-950 relative">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <span className="text-xs bg-blue-600 text-white font-bold px-3 py-1.5 rounded-xl shadow-lg">
                            🔄 이 배경 리믹스
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 text-xs font-bold text-white truncate px-1">
                        {item.title}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl text-center text-xs text-zinc-400">
                  먼저 배경화면을 생성해보세요!
                </div>
              )}
            </div>
          )}

          {activeTab === 'explore' && (
            <ExploreTab
              onSelectPromptToGenerate={(prompt, style) => {
                setActiveTab('generate');
                handleGenerate(prompt, style);
              }}
              onPreview={(item) => setPreviewWallpaper(item)}
              onRemix={(item) => setRemixWallpaper(item)}
              sampleWallpapers={SAMPLE_WALLPAPERS}
            />
          )}
        </main>

        {/* Bottom Tab Bar */}
        <PhoneTabBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          savedCount={wallpapers.length}
        />

        {/* Full Screen Lock Screen Preview Modal */}
        <FullScreenPreviewModal
          wallpaper={previewWallpaper}
          onClose={() => setPreviewWallpaper(null)}
          onDownload={handleDownload}
          onRemix={(item) => setRemixWallpaper(item)}
          onToggleFavorite={handleToggleFavorite}
        />

        {/* Remix Dialog Modal */}
        <RemixModal
          baseWallpaper={remixWallpaper}
          onClose={() => setRemixWallpaper(null)}
          onConfirmRemix={handleConfirmRemix}
          isGenerating={isGenerating}
        />

        {/* External API Key Management & Encrypted Export Modal */}
        <ApiKeyModal
          isOpen={isApiKeyModalOpen}
          onClose={() => setIsApiKeyModalOpen(false)}
          apiKey={apiKey}
          onSaveApiKey={(newKey) => setApiKey(newKey)}
          onTestConnection={handleTestConnection}
        />
      </div>
    </div>
  );
}

