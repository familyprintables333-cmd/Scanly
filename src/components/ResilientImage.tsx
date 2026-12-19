import { useState, type ReactNode } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: ReactNode;
  fallbackLabel?: string;
  eager?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon,
  fallbackLabel,
  eager = true,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 text-slate-500 ${className}`}
      >
        {fallbackIcon}
        {fallbackLabel && (
          <span className="mt-2 text-xs font-medium text-slate-600">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
