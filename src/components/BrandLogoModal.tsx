import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import {
  DoraLogo,
  DoraLogoMark,
  DORA_LOGO_LOCKUP_SVG,
  DORA_LOGO_MARK_SVG,
} from './DoraLogo';
import lockupImageUrl from '../assets/images/dora_logo_lockup_1798545995833.jpg';
import markImageUrl from '../assets/images/dora_logo_mark_1798545998113.jpg';

interface BrandLogoModalProps {
  onClose: () => void;
}

const LOCKUP_IMAGE_URL = lockupImageUrl;
const MARK_IMAGE_URL = markImageUrl;

function downloadSvg(svgContent: string, filename: string) {
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function BrandLogoModal({ onClose }: BrandLogoModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 animate-modal-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brand-logo-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-light-surface border border-light-outline-variant rounded-md w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between gap-3">
          <div>
            <h2
              id="brand-logo-modal-title"
              className="font-headline font-bold text-lg text-light-on-surface"
            >
              Dora Self Drive Brand Logos
            </h2>
            <p className="text-xs text-light-on-surface-variant mt-0.5">
              Download scalable vector SVGs or high-resolution artwork.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close brand logo kit"
            onClick={onClose}
            className="w-9 h-9 rounded-md inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 flex flex-col gap-5">
          {/* Primary Vector Lockups (Light & Dark) */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="bg-white border border-light-outline-variant rounded-md p-6 flex flex-col items-center justify-center gap-4 min-h-[140px]">
              <DoraLogo markSize={40} showTagline />
              <span className="text-xs text-light-on-surface-variant">Light Surface</span>
            </div>
            <div className="bg-accent border border-accent rounded-md p-6 flex flex-col items-center justify-center gap-4 min-h-[140px]">
              <DoraLogo markSize={40} variant="light" showTagline />
              <span className="text-xs text-on-accent/75">Dark Surface</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => downloadSvg(DORA_LOGO_LOCKUP_SVG, 'dora-self-drive-logo-lockup.svg')}
              className="inline-flex items-center gap-2 bg-light-primary text-light-on-primary px-4 py-2.5 min-h-[40px] rounded-md text-xs font-semibold hover:bg-light-on-primary-container transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Lockup SVG</span>
            </button>
            <button
              type="button"
              onClick={() => downloadSvg(DORA_LOGO_MARK_SVG, 'dora-self-drive-logo-mark.svg')}
              className="inline-flex items-center gap-2 bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-4 py-2.5 min-h-[40px] rounded-md text-xs font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Icon SVG</span>
            </button>
          </div>

          {/* Generated High-Resolution Logo Artwork */}
          <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant">
            <h3 className="font-title font-semibold text-sm text-light-on-surface">
              Logo Artwork Concepts
            </h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <figure className="sm:col-span-2 bg-white border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                <div className="aspect-[16/9] bg-white flex items-center justify-center p-2">
                  <img
                    src={LOCKUP_IMAGE_URL}
                    alt="Dora Self Drive horizontal logo lockup"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <figcaption className="px-3 py-2 border-t border-light-outline-variant flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-light-on-surface">Horizontal Lockup</span>
                  <a
                    href={LOCKUP_IMAGE_URL}
                    download="dora-self-drive-lockup.jpg"
                    className="inline-flex items-center gap-1 font-semibold text-light-primary hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save JPG</span>
                  </a>
                </figcaption>
              </figure>

              <figure className="bg-white border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                <div className="aspect-square bg-white flex items-center justify-center p-2">
                  <img
                    src={MARK_IMAGE_URL}
                    alt="Dora Self Drive road emblem mark"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <figcaption className="px-3 py-2 border-t border-light-outline-variant flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-light-on-surface">Road Emblem</span>
                  <a
                    href={MARK_IMAGE_URL}
                    download="dora-self-drive-emblem.jpg"
                    className="inline-flex items-center gap-1 font-semibold text-light-primary hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save JPG</span>
                  </a>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Color Palette & Mark Sizes */}
          <div className="pt-2 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-sm bg-light-primary border border-black/10" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-on-surface">Crimson Red</div>
                  <div className="font-mono text-light-on-surface-variant">#B91C1C</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-sm bg-accent border border-black/10" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-light-on-surface">Deep Slate</div>
                  <div className="font-mono text-light-on-surface-variant">#1E293B</div>
                </div>
              </div>
            </div>

            <div className="flex items-end gap-3" aria-label="Logo mark scale preview">
              <DoraLogoMark size={20} />
              <DoraLogoMark size={28} />
              <DoraLogoMark size={38} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
