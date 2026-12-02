import React, { useEffect, useState } from 'react';
import { BrandLogo } from './BrandLogo';

/**
 * Lightweight branded splash screen displayed briefly when launched in standalone PWA mode.
 * Automatically skipped for normal browser reloads within the same session and respects
 * prefers-reduced-motion so low-end Android devices never stall.
 */
export const PWASplashScreen: React.FC = () => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: window-controls-overlay)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const alreadyShown = sessionStorage.getItem('neha-pwa-splash-shown') === '1';
      return isStandalone && !alreadyShown && !prefersReducedMotion;
    } catch {
      return false;
    }
  });

  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem('neha-pwa-splash-shown', '1');
    } catch {
      // Ignore storage error
    }

    const fadeTimer = window.setTimeout(() => setFading(true), 550);
    const hideTimer = window.setTimeout(() => setVisible(false), 850);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060D21] px-6 text-center text-white transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center">
        <div className="rounded-full p-1 ring-4 ring-cyan-400/35">
          <BrandLogo size="lg" />
        </div>
        <p className="mt-4 font-display text-xl font-bold tracking-tight text-white">
          NEHA ENTERPRISE
        </p>
        <p className="mt-1 text-xs font-semibold tracking-wide text-cyan-300">
          Smart Digital Solutions
        </p>
        <p className="mt-1 text-[11px] text-blue-200/80">Laukaha, Madhubani, Bihar</p>
      </div>
    </div>
  );
};
