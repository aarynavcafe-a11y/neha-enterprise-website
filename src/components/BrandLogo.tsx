import React, { useState } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const LOGO_SRC = '/pwa-192x192.png';
const LOGO_RETINA_SRC = '/pwa-512x512.png';
const FALLBACK_SRC = '/assets/aistudio/NEHA_ENTERPRISE_LOGO_studio_logo_a860fd39.jpg';

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md' }) => {
  const [srcIndex, setSrcIndex] = useState(0);

  const dim =
    size === 'sm'
      ? 'h-10 w-10 text-xs'
      : size === 'lg'
        ? 'h-14 w-14 sm:h-16 sm:w-16 text-base'
        : 'h-11 w-11 sm:h-12 sm:w-12 text-sm';

  if (srcIndex >= 2) {
    return (
      <span
        aria-hidden="true"
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0B1E4B] font-display font-bold tracking-tight text-white ring-1 ring-cyan-400/40 dark:bg-blue-700 ${dim}`}
      >
        <span className="relative z-10">NE</span>
        <span className="absolute inset-x-0 bottom-0 h-1 bg-[#06B6D4]" />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_4px_14px_-4px_rgba(5,12,36,0.35)] ring-1 ring-slate-200/90 dark:ring-cyan-400/35 ${dim}`}
    >
      <img
        src={srcIndex === 0 ? LOGO_SRC : FALLBACK_SRC}
        srcSet={srcIndex === 0 ? `${LOGO_SRC} 1x, ${LOGO_RETINA_SRC} 2x` : undefined}
        alt="NEHA ENTERPRISE, LAUKAHA Logo"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setSrcIndex((prev) => prev + 1)}
        className="h-full w-full rounded-full object-cover"
      />
    </span>
  );
};
