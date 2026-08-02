export interface WallpaperItem {
  id: string;
  title: string;
  styleLabel: string;
  prompt: string;
  detailedPrompt: string;
  imageUrl: string;
  aspectRatio: '9:16';
  createdAt: string;
  isFavorite: boolean;
  downloadsCount: number;
  tags: string[];
  colorPalette: string[];
}

export interface GenerateWallpaperRequest {
  prompt: string;
  style?: string;
  colorMood?: string;
  remixFromId?: string;
  remixBasePrompt?: string;
  remixBaseImageUrl?: string;
}

export interface GenerationResponse {
  success: boolean;
  wallpapers: WallpaperItem[];
  error?: string;
}

export interface PhoneOverlayConfig {
  showOverlay: boolean;
  clockFont: 'modern' | 'serif' | 'digital' | 'handwriting';
  clockColor: string;
  clockSize: 'sm' | 'md' | 'lg';
  showBattery: boolean;
  batteryLevel: number;
  showWidgets: boolean;
  widgetStyle: 'minimal' | 'glass' | 'bold';
  customLockText?: string;
}

export type TabType = 'generate' | 'mypage' | 'remix' | 'explore';
