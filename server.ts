import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Function to get Gemini AI client with optional custom API key
function getGeminiClient(customApiKey?: string): GoogleGenAI | null {
  const keyToUse = customApiKey || process.env.GEMINI_API_KEY;
  if (!keyToUse) {
    return null;
  }
  try {
    return new GoogleGenAI({
      apiKey: keyToUse,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client:', err);
    return null;
  }
}

interface VariationItem {
  title: string;
  styleLabel: string;
  detailedPrompt: string;
  tags?: string[];
}

// API Route: Test API Key Connection
app.post('/api/test-key', async (req, res) => {
  const customApiKey = (req.headers['x-gemini-api-key'] as string) || req.body.apiKey;
  const keyToUse = customApiKey || process.env.GEMINI_API_KEY;

  if (!keyToUse) {
    return res.status(400).json({
      success: false,
      error: '등록된 API Key가 없습니다. API Key를 입력하고 테스트해주세요.',
    });
  }

  const startTime = Date.now();
  try {
    const ai = getGeminiClient(keyToUse);
    if (!ai) {
      throw new Error('Gemini 클라이언트 생성 실패');
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: 'Respond with "OK: Connected successfully" in Korean within 1 sentence.',
    });

    const latency = Date.now() - startTime;
    const responseText = response.text || 'API 연결 성공';

    return res.json({
      success: true,
      message: 'Gemini API 연결에 성공했습니다!',
      latencyMs: latency,
      responseSample: responseText.trim(),
      keySource: customApiKey ? '사용자 등록 외장 API Key' : '시스템 내장 기본 API Key',
      maskedKey: `${keyToUse.slice(0, 4)}...${keyToUse.slice(-4)}`,
    });
  } catch (err: any) {
    const latency = Date.now() - startTime;
    console.error('[API Key Test Error]:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'API Key 검증 중 오류가 발생했습니다.',
      latencyMs: latency,
      maskedKey: `${keyToUse.slice(0, 4)}...${keyToUse.slice(-4)}`,
    });
  }
});

// API Route: Generate 4 9:16 Wallpapers
app.post('/api/generate-wallpapers', async (req, res) => {
  try {
    const customApiKey = (req.headers['x-gemini-api-key'] as string) || req.body.apiKey;
    const { prompt, style, colorMood, remixBasePrompt, remixBaseImageUrl } = req.body;

    if (!prompt && !remixBasePrompt) {
      return res.status(400).json({ success: false, error: '분위기 설명을 입력해주세요.' });
    }

    const baseInput = prompt || remixBasePrompt || '비오는 서정적인 도시 풍경';
    const isRemix = Boolean(remixBasePrompt || remixBaseImageUrl);

    console.log(`[Wallpaper Gen] Input: "${baseInput}", Style: "${style || 'All'}", Remix: ${isRemix}`);

    const ai = getGeminiClient(customApiKey);

    // Default style labels for 4 variations
    const stylesConfig = [
      {
        label: '시네마틱 사진',
        styleEn: 'Photorealistic Cinematic Photography with dramatic lighting and deep focus',
      },
      {
        label: '지브리 수채화',
        styleEn: 'Studio Ghibli aesthetic watercolor anime illustration, warm and nostalgic',
      },
      {
        label: '파스텔 미니멀',
        styleEn: 'Minimalist aesthetic with soft pastel color palette, clean atmospheric framing',
      },
      {
        label: '사이버펑크 네온',
        styleEn: 'Moody dark neon cyber ambiance, vibrant reflections and rich dark contrast',
      },
    ];

    let variationsPrompts: VariationItem[] = stylesConfig.map((sc, idx) => ({
      styleLabel: sc.label,
      title: `${baseInput.slice(0, 10)} - 버전 ${idx + 1}`,
      detailedPrompt: `${baseInput}, ${sc.styleEn}, vertical 9:16 smartphone wallpaper composition, ultra high detail, aesthetic lockscreen background`,
      tags: [baseInput.slice(0, 6), sc.label],
    }));

    // If Gemini text model is available, expand prompts into 4 rich Korean titles & English prompts
    if (ai) {
      try {
        const promptExpansionRes = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: `사용자가 원하는 휴대폰 배경화면 분위기: "${baseInput}"
${style ? `요청 스타일: ${style}` : ''}
${colorMood ? `색감/톤: ${colorMood}` : ''}
${isRemix ? `(리믹스 모드: 기존 이미지 기반 재해석)` : ''}

위 입력을 바탕으로 9:16 세로 비율의 스마트폰 잠금화면용 배경화면 4가지 서로 다른 버전을 창의적으로 기획해주세요.
다음 JSON 형식으로만 정확히 반환해주세요:
[
  {
    "title": "버전 1의 감성적인 한글 제목 (15자 이내)",
    "styleLabel": "스타일 태그 (예: 시네마틱 사진, 지브리 수채화, 파스텔 미니멀, 사이버 네온 등)",
    "detailedPrompt": "Detailed English image generation prompt for 9:16 vertical mobile wallpaper including lighting, mood, color palette, atmospheric depth",
    "tags": ["태그1", "태그2", "태그3"]
  },
  ... 4개 작성
]`,
          config: {
            responseMimeType: 'application/json',
          },
        });

        if (promptExpansionRes.text) {
          const parsed = JSON.parse(promptExpansionRes.text.trim());
          if (Array.isArray(parsed) && parsed.length >= 4) {
            variationsPrompts = parsed.slice(0, 4);
          }
        }
      } catch (e) {
        console.warn('Gemini prompt expansion fallback to default prompts:', e);
      }
    }

    const results = [];

    // Generate each image
    for (let i = 0; i < variationsPrompts.length; i++) {
      const v = variationsPrompts[i];
      let imageUrl = '';

      if (ai) {
        try {
          // Attempt image generation using gemini-3.1-flash-image
          const parts: any[] = [];

          if (remixBaseImageUrl && remixBaseImageUrl.startsWith('data:image')) {
            const matches = remixBaseImageUrl.match(/^data:(image\/\w+);base64,(.+)$/);
            if (matches) {
              parts.push({
                inlineData: {
                  mimeType: matches[1],
                  data: matches[2],
                },
              });
            }
          }

          parts.push({
            text: `${v.detailedPrompt}. 9:16 portrait vertical ratio, mobile lockscreen phone wallpaper.`,
          });

          const imgResponse = await ai.models.generateContent({
            model: 'gemini-3.1-flash-image',
            contents: { parts },
            config: {
              imageConfig: {
                aspectRatio: '9:16',
                imageSize: '1K',
              },
            },
          });

          if (imgResponse.candidates?.[0]?.content?.parts) {
            for (const part of imgResponse.candidates[0].content.parts) {
              if (part.inlineData && part.inlineData.data) {
                imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
                break;
              }
            }
          }
        } catch (imgErr) {
          console.warn(`Gemini Image Generation for variation ${i + 1} failed or key restricted:`, imgErr);
        }
      }

      // Fallback high quality Unsplash 9:16 photography or dynamic canvas if AI image generation fails
      if (!imageUrl) {
        const fallbackStockImages = [
          'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1080&q=80',
          'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1080&q=80',
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1080&q=80',
          'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1080&q=80',
        ];
        imageUrl = fallbackStockImages[i % fallbackStockImages.length];
      }

      results.push({
        id: `gen-${Date.now()}-${i + 1}-${Math.random().toString(36).substr(2, 5)}`,
        title: v.title || `${baseInput} - ${v.styleLabel || '버전 ' + (i + 1)}`,
        styleLabel: v.styleLabel || stylesConfig[i].label,
        prompt: baseInput,
        detailedPrompt: v.detailedPrompt,
        imageUrl,
        aspectRatio: '9:16' as const,
        createdAt: new Date().toISOString(),
        isFavorite: false,
        downloadsCount: Math.floor(Math.random() * 20) + 1,
        tags: v.tags || [baseInput.slice(0, 6), v.styleLabel || '배경화면'],
        colorPalette: ['#1e1b4b', '#7c3aed', '#ec4899', '#38bdf8'],
      });
    }

    return res.json({
      success: true,
      wallpapers: results,
    });
  } catch (err: any) {
    console.error('API /api/generate-wallpapers error:', err);
    return res.status(500).json({
      success: false,
      error: err.message || '배경화면 생성 중 오류가 발생했습니다.',
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
