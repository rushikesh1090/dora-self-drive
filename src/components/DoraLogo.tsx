import type { SVGProps } from 'react';

export type DoraLogoVariant = 'color' | 'mono' | 'light';

interface DoraLogoMarkProps extends Omit<SVGProps<SVGSVGElement>, 'width' | 'height'> {
  size?: number;
  variant?: DoraLogoVariant;
}

/**
 * Crisp geometric "D" + sweeping road ribbon mark for Dora Self Drive.
 * Mirrors the crimson (#B91C1C) and deep slate (#1E293B) brand identity.
 */
export function DoraLogoMark({
  size = 36,
  variant = 'color',
  className = '',
  ...rest
}: DoraLogoMarkProps) {
  const primaryFill =
    variant === 'light' ? '#FFFFFF' : variant === 'mono' ? '#1E293B' : '#B91C1C';
  const secondaryFill =
    variant === 'light' ? 'rgba(255,255,255,0.82)' : '#1E293B';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Dora Self Drive logo mark"
      className={`shrink-0 ${className}`}
      {...rest}
    >
      {/* Upper crimson "D" stem & road swoop */}
      <path
        d="M14 10H31.5C40.4 10 47.4 13.7 51.3 19.8C43.2 21.8 34.4 25.5 25.8 31.8C18.5 37.1 13.1 43.2 9.2 50H4C7.7 41.6 13.1 34.5 20.6 28.8C27.2 23.8 34.7 20.4 42.1 18.6C39 15.8 34.6 14.5 29.8 14.5H21.2V26.2C18.6 28 16.2 30 14 32.1V10Z"
        fill={primaryFill}
      />
      {/* Sweeping crimson horizon ribbon accent */}
      <path
        d="M14.5 49.5C19.8 40.3 27.9 31.4 39.2 25.1C45.9 21.3 52.8 18.9 59.5 18.1C52.9 20.5 45.7 24.1 38.8 29C31.3 34.3 25.4 41.1 21.1 49.5H14.5Z"
        fill={primaryFill}
      />
      {/* Lower deep slate "D" curve completing the monogram */}
      <path
        d="M52.8 24.4C54.6 28.2 55.4 32.4 54.9 36.8C53.6 47.4 44.8 54 31.5 54H19.4C22.4 49 26.2 44.2 30.8 40.1C29.4 43.4 28.4 45.9 27.3 48.2H31.8C41.2 48.2 47.2 43.2 48.1 35.6C48.5 32.1 47.8 28.8 46.2 26.1C48.5 25.3 50.7 24.8 52.8 24.4Z"
        fill={secondaryFill}
      />
      {/* Crisp inner negative-space curve accent */}
      <path
        d="M27.3 48.2H20.8C24.8 41 31.6 33.8 40.5 28.7C42.9 27.3 45.2 26.2 47.4 25.4C41.1 30.2 34.2 37.8 27.3 48.2Z"
        fill={secondaryFill}
      />
    </svg>
  );
}

export const BRAND_TAGLINE = 'Your Keys. Your Road.';

interface DoraLogoProps {
  markSize?: number;
  variant?: DoraLogoVariant;
  showTagline?: boolean;
  className?: string;
}

export function DoraLogo({
  markSize = 36,
  variant = 'color',
  showTagline = false,
  className = '',
}: DoraLogoProps) {
  const titleColor = variant === 'light' ? 'text-white' : 'text-light-on-surface';
  const subColor =
    variant === 'light' ? 'text-white/80' : 'text-light-on-surface-variant';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <DoraLogoMark size={markSize} variant={variant} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold text-base tracking-tight whitespace-nowrap ${titleColor}`}
        >
          Dora Self Drive
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium tracking-wide whitespace-nowrap mt-1 ${subColor}`}
          >
            {BRAND_TAGLINE}
          </span>
        )}
      </span>
    </span>
  );
}

export const DORA_LOGO_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512" fill="none">
  <path d="M14 10H31.5C40.4 10 47.4 13.7 51.3 19.8C43.2 21.8 34.4 25.5 25.8 31.8C18.5 37.1 13.1 43.2 9.2 50H4C7.7 41.6 13.1 34.5 20.6 28.8C27.2 23.8 34.7 20.4 42.1 18.6C39 15.8 34.6 14.5 29.8 14.5H21.2V26.2C18.6 28 16.2 30 14 32.1V10Z" fill="#B91C1C"/>
  <path d="M14.5 49.5C19.8 40.3 27.9 31.4 39.2 25.1C45.9 21.3 52.8 18.9 59.5 18.1C52.9 20.5 45.7 24.1 38.8 29C31.3 34.3 25.4 41.1 21.1 49.5H14.5Z" fill="#B91C1C"/>
  <path d="M52.8 24.4C54.6 28.2 55.4 32.4 54.9 36.8C53.6 47.4 44.8 54 31.5 54H19.4C22.4 49 26.2 44.2 30.8 40.1C29.4 43.4 28.4 45.9 27.3 48.2H31.8C41.2 48.2 47.2 43.2 48.1 35.6C48.5 32.1 47.8 28.8 46.2 26.1C48.5 25.3 50.7 24.8 52.8 24.4Z" fill="#1E293B"/>
  <path d="M27.3 48.2H20.8C24.8 41 31.6 33.8 40.5 28.7C42.9 27.3 45.2 26.2 47.4 25.4C41.1 30.2 34.2 37.8 27.3 48.2Z" fill="#1E293B"/>
</svg>`;

export const DORA_LOGO_LOCKUP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 100" width="840" height="200" fill="none">
  <rect width="420" height="100" fill="#FFFFFF"/>
  <g transform="translate(24, 18)">
    <path d="M14 10H31.5C40.4 10 47.4 13.7 51.3 19.8C43.2 21.8 34.4 25.5 25.8 31.8C18.5 37.1 13.1 43.2 9.2 50H4C7.7 41.6 13.1 34.5 20.6 28.8C27.2 23.8 34.7 20.4 42.1 18.6C39 15.8 34.6 14.5 29.8 14.5H21.2V26.2C18.6 28 16.2 30 14 32.1V10Z" fill="#B91C1C"/>
    <path d="M14.5 49.5C19.8 40.3 27.9 31.4 39.2 25.1C45.9 21.3 52.8 18.9 59.5 18.1C52.9 20.5 45.7 24.1 38.8 29C31.3 34.3 25.4 41.1 21.1 49.5H14.5Z" fill="#B91C1C"/>
    <path d="M52.8 24.4C54.6 28.2 55.4 32.4 54.9 36.8C53.6 47.4 44.8 54 31.5 54H19.4C22.4 49 26.2 44.2 30.8 40.1C29.4 43.4 28.4 45.9 27.3 48.2H31.8C41.2 48.2 47.2 43.2 48.1 35.6C48.5 32.1 47.8 28.8 46.2 26.1C48.5 25.3 50.7 24.8 52.8 24.4Z" fill="#1E293B"/>
    <path d="M27.3 48.2H20.8C24.8 41 31.6 33.8 40.5 28.7C42.9 27.3 45.2 26.2 47.4 25.4C41.1 30.2 34.2 37.8 27.3 48.2Z" fill="#1E293B"/>
  </g>
  <text x="108" y="54" fill="#1E293B" font-family="Spline Sans, Plus Jakarta Sans, system-ui, sans-serif" font-size="36" font-weight="700" letter-spacing="-0.02em">Dora Self Drive</text>
  <text x="110" y="76" fill="#475569" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="0.06em">Your Keys. Your Road.</text>
</svg>`;
