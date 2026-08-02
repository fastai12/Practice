import { WallpaperItem } from '../types';

// Helper to generate artistic high-res 9:16 Canvas Data URLs for aesthetic phone wallpapers
export function createAestheticWallpaperDataUrl(
  prompt: string,
  variantIndex: number,
  styleLabel: string
): string {
  if (typeof document === 'undefined') return '';

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920; // Exact 9:16 portrait mobile resolution
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Theme palettes based on variantIndex and prompt
  const palettes = [
    {
      bg1: '#0d1117', bg2: '#161b22', accent1: '#7c3aed', accent2: '#3b82f6', accent3: '#06b6d4',
      name: 'Cinematic Night'
    },
    {
      bg1: '#1a0b2e', bg2: '#2b1055', accent1: '#f43f5e', accent2: '#fb923c', accent3: '#facc15',
      name: 'Sunset Glow'
    },
    {
      bg1: '#062021', bg2: '#022c22', accent1: '#10b981', accent2: '#34d399', accent3: '#a7f3d0',
      name: 'Forest Emerald'
    },
    {
      bg1: '#111827', bg2: '#1f2937', accent1: '#ec4899', accent2: '#8b5cf6', accent3: '#6366f1',
      name: 'Cyber Neon'
    }
  ];

  const p = palettes[variantIndex % palettes.length];

  // Base vertical gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 1920);
  grad.addColorStop(0, p.bg1);
  grad.addColorStop(0.5, p.bg2);
  grad.addColorStop(1, p.bg1);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1920);

  // Artistic background circles / ambient lights
  const numOrbs = 6;
  for (let i = 0; i < numOrbs; i++) {
    const cx = (Math.sin(i * 1.5 + variantIndex) * 0.4 + 0.5) * 1080;
    const cy = (Math.cos(i * 1.2 + variantIndex) * 0.4 + 0.5) * 1920;
    const radius = 300 + i * 80;

    const radialGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
    const color = i % 3 === 0 ? p.accent1 : i % 3 === 1 ? p.accent2 : p.accent3;
    radialGrad.addColorStop(0, color + 'aa');
    radialGrad.addColorStop(0.6, color + '33');
    radialGrad.addColorStop(1, 'transparent');

    ctx.fillStyle = radialGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw artistic elements based on prompt keywords
  ctx.save();
  if (prompt.includes('비') || prompt.includes('rain') || variantIndex === 0) {
    // Rain streaks effect
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 150; i++) {
      const rx = Math.random() * 1080;
      const ry = Math.random() * 1920;
      const len = 40 + Math.random() * 60;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 10, ry + len);
      ctx.stroke();
    }
  }

  // Soft Bokeh / Stars / City Lights
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  for (let i = 0; i < 80; i++) {
    const bx = Math.random() * 1080;
    const by = Math.random() * 1920;
    const br = 2 + Math.random() * 6;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Silhouette / City Skyline / Horizon at bottom
  ctx.fillStyle = 'rgba(10, 10, 20, 0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 1920);
  ctx.lineTo(0, 1500);

  // Generate random building or mountain peaks skyline
  for (let x = 0; x <= 1080; x += 60) {
    const h = 1400 + Math.sin(x * 0.01 + variantIndex) * 150 + Math.random() * 80;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(1080, 1920);
  ctx.closePath();
  ctx.fill();

  // Subtle aesthetic typography watermarking in clean subtle tone
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.font = '500 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`AI WALLPAPER • ${styleLabel}`, 540, 1820);

  ctx.font = '300 20px sans-serif';
  ctx.fillText(`"${prompt.slice(0, 30)}"`, 540, 1855);

  ctx.restore();

  return canvas.toDataURL('image/png');
}

export const SAMPLE_WALLPAPERS: WallpaperItem[] = [
  {
    id: 'sample-1',
    title: '서정적 네온 비의 도시',
    styleLabel: '시네마틱 리얼',
    prompt: '비오는 서정적인 도시 풍경',
    detailedPrompt: 'A moody rainy city street at night, glowing neon light reflections on wet pavement, 9:16 vertical smartphone wallpaper',
    imageUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1080&q=80',
    aspectRatio: '9:16',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    isFavorite: true,
    downloadsCount: 142,
    tags: ['도시', '비', '야경', '네온'],
    colorPalette: ['#0d1117', '#3b82f6', '#ec4899', '#7c3aed']
  },
  {
    id: 'sample-2',
    title: '지브리 감성 빗속 카페',
    styleLabel: '지브리 수채화',
    prompt: '비오는 서정적인 도시 풍경',
    detailedPrompt: 'A warm cozy Japanese alley cafe during a gentle rain, Studio Ghibli style anime watercolor illustration, 9:16 vertical',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1080&q=80',
    aspectRatio: '9:16',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    isFavorite: false,
    downloadsCount: 98,
    tags: ['지브리', '수채화', '카페', '비'],
    colorPalette: ['#1e1b4b', '#fb923c', '#facc15', '#38bdf8']
  },
  {
    id: 'sample-3',
    title: '몽환적 핑크 노을 바다',
    styleLabel: '파스텔 드림',
    prompt: '분홍빛 노을이 지는 에메랄드 바다',
    detailedPrompt: 'A dreamlike pastel beach with glowing violet wave foam, serene pink sunset sky, minimalist 9:16 wallpaper',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1080&q=80',
    aspectRatio: '9:16',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    isFavorite: true,
    downloadsCount: 230,
    tags: ['노을', '바다', '파스텔', '감성'],
    colorPalette: ['#fda4af', '#a855f7', '#38bdf8', '#fff1f2']
  },
  {
    id: 'sample-4',
    title: '심야 은하수 다락방',
    styleLabel: '미니멀 감성',
    prompt: '별이 쏟아지는 창가 고양이',
    detailedPrompt: 'A quiet rooftop window with starry night sky and galaxy, silhouette of a resting cat, serene phone background',
    imageUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1080&q=80',
    aspectRatio: '9:16',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    isFavorite: false,
    downloadsCount: 88,
    tags: ['밤하늘', '은하수', '창가', '고양이'],
    colorPalette: ['#0f172a', '#6366f1', '#e0e7ff', '#1e293b']
  }
];
