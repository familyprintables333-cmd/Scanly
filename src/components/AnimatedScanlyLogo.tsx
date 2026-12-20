import { ASSETS } from '../constants/assets';

type AnimatedScanlyLogoProps = {
  className?: string;
  alt?: string;
  src?: string;
  lineClassName?: string;
};

/**
 * The original Scanly logo with the signature blue scanning line passing
 * over it. Used for the opening splash and every in-app Scanly logo
 * placement so the brand mark always reads the same way.
 */
export function AnimatedScanlyLogo({
  className = '',
  alt = 'Scanly logo',
  src = ASSETS.scanlyLogo,
  lineClassName = 'scanly-logo-scan-line',
}: AnimatedScanlyLogoProps) {
  return (
    <span className={`relative block shrink-0 overflow-hidden ${className}`}>
      <img src={src} alt={alt} className="block h-full w-full object-contain" />
      <span
        aria-hidden="true"
        className={`${lineClassName} pointer-events-none absolute left-[9%] right-[9%] top-0 h-[3px] rounded-full bg-gradient-to-r from-transparent via-sky-500 to-transparent shadow-[0_0_16px_rgba(14,165,233,0.9)]`}
      />
    </span>
  );
}
