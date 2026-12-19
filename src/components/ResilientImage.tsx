import { useEffect, useState, type ReactNode } from 'react';
import { ImageIcon } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackIcon?: ReactNode;
  fallbackLabel?: string;
  eager?: boolean;
}

export function ResilientImage({ src, alt, className = '', fallbackIcon, fallbackLabel, eager = true }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  if (!src || failed) {
    return (
      <div role="img" aria-label={alt} className={`flex flex-col items-center justify-center bg-gradient-to-br from-sky-100 via-slate-50 to-blue-100 text-blue-700 ${className}`}>
        {fallbackIcon ?? <ImageIcon className="h-12 w-12" aria-hidden="true" />}
        {fallbackLabel && <span className="mt-3 text-sm font-extrabold text-slate-700">{fallbackLabel}</span>}
      </div>
    );
  }
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} className={className} />;
}
