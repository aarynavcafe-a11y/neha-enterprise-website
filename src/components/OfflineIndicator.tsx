import React from 'react';
import { WifiOff } from 'lucide-react';
import type { Language } from '../types.ts';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface OfflineIndicatorProps {
  lang: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ lang }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-3 bottom-20 left-3 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-cyan-400/40 bg-[#050E26]/95 px-4 py-3 text-xs font-medium text-white shadow-2xl backdrop-blur-xl lg:right-auto lg:bottom-4 lg:left-4"
    >
      <div className="flex items-start gap-2.5">
        <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
        <span className="leading-snug">
          {lang === 'hi'
            ? 'ऑफ़लाइन मोड — कैश्ड सेवाएं उपलब्ध हैं। लाइव बुकिंग, लॉगिन या पेमेंट के लिए इंटरनेट ज़रूरी है।'
            : 'Offline Mode — Cached services remain available. Live booking, login, and payment require internet.'}
        </span>
      </div>
      <a
        href="/offline.html"
        className="shrink-0 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
      >
        {lang === 'hi' ? 'सहायता' : 'Offline Help'}
      </a>
    </div>
  );
};
