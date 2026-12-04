import React, { useEffect, useState } from 'react';
import { Download, Monitor, Share, ShieldCheck, Smartphone, X } from 'lucide-react';
import type { Language } from '../types.ts';
import { InstallPlatform, usePWAInstall } from '../hooks/usePWAInstall';
import { BrandLogo } from './BrandLogo';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'header' | 'drawer' | 'footer' | 'hero' | 'hero-subtle';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isPrompting, platform, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [guideTab, setGuideTab] = useState<InstallPlatform>(platform);

  useEffect(() => {
    setGuideTab(platform);
  }, [platform]);

  useEffect(() => {
    if (!showGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showGuide]);

  // Hide install button completely once running inside the installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const label =
    variant === 'hero' || variant === 'hero-subtle'
      ? lang === 'hi'
        ? 'NEHA ऐप इंस्टॉल करें'
        : 'Install NEHA App'
      : lang === 'hi'
        ? 'ऐप इंस्टॉल करें'
        : 'Install App';

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome !== 'unavailable') {
        return;
      }
    }
    setGuideTab(platform);
    setShowGuide(true);
  };

  const buttonClasses =
    variant === 'hero'
      ? 'inline-flex min-h-[50px] shrink-0 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-xl border border-cyan-300/45 bg-cyan-400/15 px-6 py-3 text-sm font-semibold text-cyan-100 shadow-[0_12px_32px_-12px_rgba(6,182,212,0.55)] backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan-300/80 hover:bg-cyan-400/25 disabled:cursor-wait disabled:opacity-70 sm:text-base'
      : variant === 'hero-subtle'
        ? 'inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-400/20 disabled:cursor-wait disabled:opacity-70 sm:text-sm'
        : variant === 'drawer'
          ? 'mt-3 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-50 px-4 text-xs font-semibold text-[#0E7490] transition-colors hover:bg-cyan-100 disabled:cursor-wait disabled:opacity-70 dark:border-cyan-400/35 dark:bg-cyan-500/15 dark:text-cyan-200'
          : variant === 'footer'
            ? 'inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-400/15 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-400/25 disabled:cursor-wait disabled:opacity-70'
            : 'hidden h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/35 bg-cyan-50/90 px-2 text-[11px] font-semibold text-[#0B3B6B] transition-colors hover:border-[#06B6D4] hover:bg-cyan-100/80 disabled:cursor-wait disabled:opacity-70 sm:inline-flex 2xl:px-3 2xl:text-xs dark:border-cyan-400/35 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:border-cyan-300';

  const activePlatform: 'android' | 'windows' | 'ios' =
    guideTab === 'ios' ? 'ios' : guideTab === 'android' ? 'android' : 'windows';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPrompting}
        aria-label={label}
        title={label}
        className={buttonClasses}
      >
        <Download
          className={`h-3.5 w-3.5 shrink-0 ${
            variant === 'hero' || variant === 'hero-subtle' || variant === 'footer'
              ? 'text-cyan-300'
              : 'text-[#0891B2] dark:text-cyan-300'
          }`}
          aria-hidden="true"
        />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030818]/80 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-md rounded-3xl border border-cyan-500/25 bg-white p-6 text-slate-900 shadow-2xl dark:border-cyan-400/25 dark:bg-[#08132B] dark:text-slate-100">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <BrandLogo size="sm" />
                <div>
                  <h3
                    id="pwa-install-guide-title"
                    className="font-display text-base font-bold text-[#050C24] dark:text-white"
                  >
                    {lang === 'hi' ? 'NEHA ऐप इंस्टॉल करें' : 'Install NEHA ENTERPRISE App'}
                  </h3>
                  <p className="font-mono-num text-xs text-slate-500 dark:text-cyan-200/75">
                    https://nehaenterpriselkh.in
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-cyan-500/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Device Switcher Tabs */}
            <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#040A1E]">
              <button
                type="button"
                onClick={() => setGuideTab('android')}
                className={`inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold transition-colors ${
                  activePlatform === 'android'
                    ? 'bg-white text-[#050C24] shadow-sm dark:bg-[#102552] dark:text-cyan-200'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Android</span>
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('windows')}
                className={`inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold transition-colors ${
                  activePlatform === 'windows'
                    ? 'bg-white text-[#050C24] shadow-sm dark:bg-[#102552] dark:text-cyan-200'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Windows</span>
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('ios')}
                className={`inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold transition-colors ${
                  activePlatform === 'ios'
                    ? 'bg-white text-[#050C24] shadow-sm dark:bg-[#102552] dark:text-cyan-200'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                <Share className="h-3.5 w-3.5" aria-hidden="true" />
                <span>iPhone</span>
              </button>
            </div>

            {/* Platform-Specific Steps */}
            <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activePlatform === 'android' && (
                <>
                  <li>
                    {lang === 'hi' ? (
                      <>
                        1. Android फोन में <strong>Google Chrome</strong> पर{' '}
                        <strong>https://nehaenterpriselkh.in</strong> खोलें।
                      </>
                    ) : (
                      <>
                        1. Open <strong>https://nehaenterpriselkh.in</strong> in{' '}
                        <strong>Google Chrome</strong> on Android.
                      </>
                    )}
                  </li>
                  <li>
                    {lang === 'hi' ? (
                      <>
                        2. ऊपर दाईं ओर <strong>तीन डॉट (⋮)</strong> मेनू पर टैप करें और{' '}
                        <strong>Install app</strong> या <strong>Add to Home screen</strong> चुनें।
                      </>
                    ) : (
                      <>
                        2. Tap the top-right <strong>menu (⋮)</strong> and choose{' '}
                        <strong>Install app</strong> (or <strong>Add to Home screen</strong>).
                      </>
                    )}
                  </li>
                  <li>
                    {lang === 'hi' ? (
                      <>
                        3. <strong>Install</strong> पर टैप करें — <strong>NEHA</strong> ऐप आइकन होम
                        स्क्रीन पर जुड़ जाएगा।
                      </>
                    ) : (
                      <>
                        3. Tap <strong>Install</strong> — the <strong>NEHA</strong> app icon will
                        appear on your Home Screen.
                      </>
                    )}
                  </li>
                </>
              )}

              {activePlatform === 'windows' && (
                <>
                  <li>
                    {lang === 'hi' ? (
                      <>
                        1. Windows PC पर <strong>Chrome</strong> या <strong>Microsoft Edge</strong>{' '}
                        में <strong>https://nehaenterpriselkh.in</strong> खोलें।
                      </>
                    ) : (
                      <>
                        1. Open <strong>https://nehaenterpriselkh.in</strong> in{' '}
                        <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>.
                      </>
                    )}
                  </li>
                  <li>
                    {lang === 'hi' ? (
                      <>
                        2. एड्रेस बार के दाईं ओर <strong>Install आइकन</strong> पर क्लिक करें (या
                        मेनू → <strong>Install NEHA ENTERPRISE</strong>)।
                      </>
                    ) : (
                      <>
                        2. Click the <strong>Install icon</strong> in the right side of the address
                        bar (or Menu → <strong>Install NEHA ENTERPRISE</strong>).
                      </>
                    )}
                  </li>
                  <li>
                    {lang === 'hi' ? (
                      <>
                        3. <strong>Install</strong> पर क्लिक करें — यह डेस्कटॉप और Start Menu में
                        स्टैंडअलोन ऐप की तरह खुल जाएगा।
                      </>
                    ) : (
                      <>
                        3. Click <strong>Install</strong> to pin the standalone app to your Desktop,
                        Taskbar, and Start Menu.
                      </>
                    )}
                  </li>
                </>
              )}

              {activePlatform === 'ios' && (
                <>
                  <li>
                    {lang === 'hi' ? (
                      <>
                        1. iPhone / iPad में <strong>Safari</strong> ब्राउज़र में वेबसाइट खोलें।
                      </>
                    ) : (
                      <>
                        1. Open the website in <strong>Safari</strong> on iPhone or iPad.
                      </>
                    )}
                  </li>
                  <li>
                    {lang === 'hi' ? (
                      <>
                        2. नीचे टूलबार में <strong>Share</strong> बटन पर टैप करें।
                      </>
                    ) : (
                      <>
                        2. Tap the <strong>Share</strong> button in the Safari toolbar.
                      </>
                    )}
                  </li>
                  <li>
                    {lang === 'hi' ? (
                      <>
                        3. नीचे स्क्रॉल करें और <strong>Add to Home Screen</strong> →{' '}
                        <strong>Add</strong> चुनें।
                      </>
                    ) : (
                      <>
                        3. Scroll down and tap <strong>Add to Home Screen</strong> →{' '}
                        <strong>Add</strong>.
                      </>
                    )}
                  </li>
                </>
              )}
            </ol>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-cyan-200/80 bg-cyan-50/70 px-3 py-2 text-xs text-[#0B3B6B] dark:border-cyan-500/25 dark:bg-cyan-950/35 dark:text-cyan-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'ऑफ़लाइन कैशिंग और HTTPS सुरक्षा के साथ तेज़ ऐप अनुभव।'
                  : 'Secured over HTTPS with offline caching & standalone app mode.'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] text-sm font-semibold text-white"
            >
              {lang === 'hi' ? 'ठीक है' : 'Got It'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
