import React from 'react';
import { Sparkles, Image as ImageIcon, Repeat, Compass } from 'lucide-react';
import { TabType } from '../types';

interface PhoneTabBarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  savedCount: number;
}

export const PhoneTabBar: React.FC<PhoneTabBarProps> = ({
  activeTab,
  onTabChange,
  savedCount,
}) => {
  const tabs = [
    {
      id: 'generate' as TabType,
      label: '배경 생성',
      icon: Sparkles,
      badge: null,
    },
    {
      id: 'mypage' as TabType,
      label: '마이페이지',
      icon: ImageIcon,
      badge: savedCount > 0 ? savedCount : null,
    },
    {
      id: 'remix' as TabType,
      label: '리믹스',
      icon: Repeat,
      badge: null,
    },
    {
      id: 'explore' as TabType,
      label: '추천 테마',
      icon: Compass,
      badge: null,
    },
  ];

  return (
    <div className="bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 text-slate-400 py-2 px-3 sticky bottom-0 z-30 select-none">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all relative ${
                isActive
                  ? 'text-violet-400 font-semibold scale-105'
                  : 'hover:text-slate-200 text-slate-400'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'text-violet-400 stroke-[2.5]' : ''}`} />
                {tab.badge !== null && (
                  <span className="absolute -top-1.5 -right-2 bg-gradient-to-r from-pink-500 to-violet-500 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full min-w-[16px] text-center shadow-sm">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] tracking-tight">{tab.label}</span>
              {isActive && (
                <div className="w-1 h-1 rounded-full bg-violet-400 absolute -bottom-0.5"></div>
              )}
            </button>
          );
        })}
      </div>
      
      {/* Home Indicator line */}
      <div className="w-32 h-1 bg-slate-700/60 rounded-full mx-auto mt-1.5"></div>
    </div>
  );
};
