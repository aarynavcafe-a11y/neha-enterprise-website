import React, { useEffect, useState } from 'react';
import { CalendarCheck2, Home, LayoutGrid, SearchCheck, User } from 'lucide-react';
import type { Language } from '../types.ts';

interface MobileBottomNavProps {
  lang: Language;
  bookingCount: number;
  bookingModalOpen: boolean;
  trackModalOpen: boolean;
  loginModalOpen: boolean;
  onGoHome: () => void;
  onGoServices: () => void;
  onOpenBooking: () => void;
  onOpenTrack: () => void;
  onOpenProfile: () => void;
}

type BottomTabId = 'home' | 'services' | 'bookings' | 'track' | 'profile';

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  lang,
  bookingCount,
  bookingModalOpen,
  trackModalOpen,
  loginModalOpen,
  onGoHome,
  onGoServices,
  onOpenBooking,
  onOpenTrack,
  onOpenProfile,
}) => {
  const [scrollTab, setScrollTab] = useState<'home' | 'services'>('home');

  useEffect(() => {
    const handleScroll = () => {
      const servicesEl = document.getElementById('all-services');
      if (!servicesEl) return;
      const rect = servicesEl.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.45) {
        setScrollTab('services');
      } else {
        setScrollTab('home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeTab: BottomTabId = bookingModalOpen
    ? 'bookings'
    : trackModalOpen
      ? 'track'
      : loginModalOpen
        ? 'profile'
        : scrollTab;

  const tabs: {
    id: BottomTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
    badge?: number;
  }[] = [
    {
      id: 'home',
      label: lang === 'hi' ? 'होम' : 'Home',
      icon: Home,
      onClick: onGoHome,
    },
    {
      id: 'services',
      label: lang === 'hi' ? 'सेवाएं' : 'Services',
      icon: LayoutGrid,
      onClick: onGoServices,
    },
    {
      id: 'bookings',
      label: lang === 'hi' ? 'बुकिंग' : 'Bookings',
      icon: CalendarCheck2,
      onClick: onOpenBooking,
    },
    {
      id: 'track',
      label: lang === 'hi' ? 'ट्रैक' : 'Track',
      icon: SearchCheck,
      onClick: onOpenTrack,
      badge: bookingCount > 0 ? bookingCount : undefined,
    },
    {
      id: 'profile',
      label: lang === 'hi' ? 'प्रोफ़ाइल' : 'Profile',
      icon: User,
      onClick: onOpenProfile,
    },
  ];

  return (
    <nav
      aria-label={lang === 'hi' ? 'मोबाइल ऐप नेविगेशन' : 'Mobile App Navigation'}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/94 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_32px_-16px_rgba(5,12,36,0.22)] backdrop-blur-xl lg:hidden dark:border-cyan-500/20 dark:bg-[#050C22]/95"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5 items-stretch px-1.5 pt-1 pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <li key={tab.id} className="min-w-0">
              <button
                type="button"
                onClick={tab.onClick}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[54px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 transition-all duration-150 active:scale-95 ${
                  isActive
                    ? 'text-[#0B3B6B] dark:text-cyan-300'
                    : 'text-slate-500 hover:text-[#050C24] dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <span
                  className={`relative flex h-7 w-11 items-center justify-center rounded-xl transition-colors duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#2563EB]/14 to-[#06B6D4]/20 text-[#1D4ED8] dark:from-[#2563EB]/30 dark:to-[#06B6D4]/25 dark:text-cyan-300'
                      : ''
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" />
                  {tab.badge !== undefined && (
                    <span className="font-mono-num absolute -top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] px-1 text-[9px] font-bold text-white shadow-sm">
                      {tab.badge > 9 ? '9+' : tab.badge}
                    </span>
                  )}
                </span>
                <span
                  className={`max-w-full truncate text-[10.5px] leading-none ${
                    isActive ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
