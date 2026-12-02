import React, { useState } from 'react';
import { Monitor } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  eager?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  fallbackTitle,
  className = '',
  eager = false,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0F2557] via-[#173678] to-[#0B1221] p-6 text-center text-white ${className}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10">
          <Monitor className="h-6 w-6 text-amber-400" aria-hidden="true" />
        </div>
        <p className="font-display text-sm font-semibold tracking-tight text-white/90">
          {fallbackTitle}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
