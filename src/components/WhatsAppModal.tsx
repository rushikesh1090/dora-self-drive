import { useState } from 'react';
import { X, MessageCircle, Copy, Check, Phone } from 'lucide-react';
import { PHONE_DISPLAY, PHONE_HREF, WHATSAPP_NUMBER } from '../data/fleetData';

interface WhatsAppModalProps {
  initialMessage: string;
  onClose: () => void;
}

export function WhatsAppModal({ initialMessage, onClose }: WhatsAppModalProps) {
  const [message, setMessage] = useState(initialMessage);
  const [copied, setCopied] = useState(false);

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-modal-fade"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="WhatsApp quick message"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-light-surface rounded-t-xl sm:rounded-lg border border-light-outline-variant shadow-2xl overflow-hidden animate-sheet-up"
      >
        <div className="bg-whatsapp text-on-whatsapp px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            <div>
              <h2 className="font-title font-semibold text-base leading-tight">Dora WhatsApp Desk</h2>
              <p className="text-xs opacity-90 font-mono">{PHONE_DISPLAY}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close WhatsApp composer"
            onClick={onClose}
            className="w-9 h-9 rounded-md inline-flex items-center justify-center hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <p className="text-xs text-light-on-surface-variant leading-relaxed">
            Edit your message below for instant car availability, airport T1/T2 handover updates, or custom outstation quotes.
          </p>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-light-on-surface">Message</span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="bg-light-surface border border-light-outline-variant rounded-sm p-3 text-sm leading-relaxed resize-none focus:border-whatsapp focus:outline-none focus:ring-1 focus:ring-whatsapp"
            />
          </label>

          <div className="flex flex-col gap-2">
            <a
              href={waHref}
              className="min-h-[44px] w-full bg-whatsapp text-on-whatsapp rounded-md text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Open in WhatsApp</span>
            </a>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[40px] bg-light-surface-container-low text-light-on-surface border border-light-outline-variant rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{copied ? 'Copied' : 'Copy Message'}</span>
              </button>
              <a
                href={PHONE_HREF}
                className="min-h-[40px] bg-light-surface-container-low text-light-on-surface border border-light-outline-variant rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                <span>Call Desk</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
