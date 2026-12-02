import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import type { Language } from '../types.ts';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BrandLogo } from './BrandLogo';

interface PWAInstallBannerProps {
  lang: Language;
  suppressed?: boolean;
}

const SHOW_DELAY_MS = 2200;

/**
 * Compact, elegant, non-intrusive floating PWA install prompt:
 * - Renders ONLY when the browser genuinely confirms PWA installability (beforeinstallprompt).
 * - Triggers the exact same shared install() flow as the top navigation Install App button.
 * - Permanently respects dismissal via localStorage so it never appears repeatedly.
 * - Automatically stays hidden when already installed or while any modal is open.
 */
export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  lang,
  suppressed = false,
}) => {
  const { isInstallable, isInstalled, isPrompting, popupDismissed, install, dismissPopup } =
    usePWAInstall();
  const [readyToShow, setReadyToShow] = useState(false);

  useEffect(() => {
    if (!isInstallable || isInstalled || popupDismissed) {
      setReadyToShow(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setReadyToShow(true);
    }, SHOW_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isInstallable, isInstalled, popupDismissed]);

  if (!isInstallable || isInstalled || popupDismissed || suppressed || !readyToShow) {
    return null;
  }

  const handleInstallClick = async () => {
    const outcome = await install();
    // If the user dismisses the native OS install prompt from this popup,
    // remember their choice so the floating popup does not nag them again.
    if (outcome === 'dismissed') {
      dismissPopup();
    }
  };

  return (
    <aside
      role="region"
      aria-label={lang === 'hi' ? 'NEHA ऐप इंस्टॉल करें' : 'Install NEHA App'}
      className="fixed right-3 bottom-[76px] left-3 z-40 mx-auto max-w-[390px] rounded-2xl border border-cyan-400/30 bg-[#06112C]/94 px-3 py-2.5 text-white shadow-[0_18px_44px_-14px_rgba(3,8,22,0.88)] backdrop-blur-xl transition-all duration-200 lg:right-5 lg:bottom-5 lg:left-auto lg:w-[356px]"
    >
      <div className="flex items-center gap-2.5">
        <BrandLogo size="sm" />

        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[13px] leading-tight font-bold text-white">
            {lang === 'hi' ? 'NEHA ऐप इंस्टॉल करें' : 'Install NEHA App'}
          </p>
          <p className="mt-0.5 truncate text-[11px] leading-tight text-cyan-200/80">
            {lang === 'hi'
              ? 'होम स्क्रीन से तुरंत एक्सेस'
              : 'Quick launch & offline ready'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleInstallClick}
          disabled={isPrompting}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-3.5 text-xs font-semibold text-white shadow-sm ring-1 ring-cyan-300/35 transition-opacity hover:opacity-95 disabled:cursor-wait disabled:opacity-70"
        >
          <Download className="h-3.5 w-3.5 shrink-0 text-cyan-100" aria-hidden="true" />
          <span>{lang === 'hi' ? 'इंस्टॉल' : 'Install'}</span>
        </button>

        <button
          type="button"
          onClick={dismissPopup}
          aria-label={lang === 'hi' ? 'पॉपअप बंद करें' : 'Dismiss install prompt'}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
};
