import { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/fleetData';

interface FaqModalProps {
  onClose: () => void;
}

export function FaqModal({ onClose }: FaqModalProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-modal-fade"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="FAQs and rental policies"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88vh] bg-light-surface rounded-t-xl sm:rounded-lg border border-light-outline-variant shadow-2xl flex flex-col overflow-hidden animate-sheet-up"
      >
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between shrink-0">
          <h2 className="font-headline font-bold text-lg text-light-on-surface">
            FAQs &amp; Rental Policies
          </h2>
          <button
            type="button"
            aria-label="Close FAQs modal"
            onClick={onClose}
            className="w-10 h-10 rounded-md inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto divide-y divide-light-outline-variant">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="px-5 py-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full py-3.5 flex items-center justify-between gap-3 text-left text-sm font-semibold text-light-on-surface cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-light-on-surface-variant shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 text-sm text-light-on-surface-variant leading-relaxed">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
