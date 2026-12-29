import { useState } from 'react';
import { X, Calendar, MapPin, FileText } from 'lucide-react';
import type { BookingRecord, QuoteEnquiry } from '../types/booking';
import { formatDisplayDateTime, formatINR } from '../utils/format';

interface MyTripsDrawerProps {
  bookings: BookingRecord[];
  enquiries: QuoteEnquiry[];
  onClose: () => void;
  onCancelBooking: (bookingId: string) => void;
}

export function MyTripsDrawer({
  bookings,
  enquiries,
  onClose,
  onCancelBooking,
}: MyTripsDrawerProps) {
  const [tab, setTab] = useState<'bookings' | 'enquiries'>('bookings');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end md:items-stretch md:justify-end animate-modal-fade"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="My trips and quote enquiries"
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-md max-h-[88vh] md:max-h-full bg-light-surface rounded-t-xl md:rounded-none border-t md:border-t-0 md:border-l border-light-outline-variant shadow-2xl flex flex-col overflow-hidden animate-sheet-up"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between shrink-0">
          <h2 className="font-headline font-bold text-lg text-light-on-surface">My Trips</h2>
          <button
            type="button"
            aria-label="Close trips drawer"
            onClick={onClose}
            className="w-10 h-10 rounded-md inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-light-outline-variant flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'bookings'
                ? 'bg-light-secondary text-light-on-secondary'
                : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('enquiries')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'enquiries'
                ? 'bg-light-secondary text-light-on-secondary'
                : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Quote Requests ({enquiries.length})
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-5 flex-1 flex flex-col gap-3">
          {tab === 'bookings' ? (
            bookings.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center gap-2">
                <Calendar className="w-8 h-8 text-light-outline" aria-hidden="true" />
                <p className="text-sm font-semibold text-light-on-surface">No bookings yet</p>
                <p className="text-xs text-light-on-surface-variant max-w-xs">
                  Select any car from the Mumbai fleet to reserve with transparent GST and refundable deposit.
                </p>
              </div>
            ) : (
              bookings.map((booking) => (
                <article
                  key={booking.id}
                  className="border border-light-outline-variant rounded-md p-4 flex flex-col gap-2.5 bg-light-surface"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title font-semibold text-sm text-light-on-surface">
                        {booking.carName}
                      </h3>
                      <p className="font-mono text-[11px] text-light-on-surface-variant">
                        {booking.id}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        booking.status === 'Confirmed' ? 'text-success' : 'text-light-error'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="text-xs text-light-on-surface-variant flex flex-col gap-1">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
                      <span className="truncate">{booking.pickupLocation}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {formatDisplayDateTime(booking.pickupDateTime)} – {formatDisplayDateTime(booking.returnDateTime)}
                      </span>
                    </span>
                  </div>

                  <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-headline font-bold text-base text-light-on-surface tabular-nums leading-tight">
                        {formatINR(booking.payableNow ?? booking.totalRentalPayable)}
                      </span>
                      <span className="text-[11px] text-light-on-surface-variant tabular-nums">
                        {booking.paymentMode === 'token'
                          ? `Token paid · Balance ${formatINR(Math.max(0, booking.totalRentalPayable - 500))}`
                          : booking.promoCode
                            ? `Paid in full · ${booking.promoCode}`
                            : 'Incl. GST & deposit'}
                      </span>
                    </div>
                    {booking.status === 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() => onCancelBooking(booking.id)}
                        className="text-xs font-semibold text-light-error hover:underline cursor-pointer shrink-0"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </article>
              ))
            )
          ) : enquiries.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-2">
              <FileText className="w-8 h-8 text-light-outline" aria-hidden="true" />
              <p className="text-sm font-semibold text-light-on-surface">No quote requests yet</p>
              <p className="text-xs text-light-on-surface-variant max-w-xs">
                Need an outstation, wedding, or monthly subscription tariff? Submit a free quote request anytime.
              </p>
            </div>
          ) : (
            enquiries.map((eq) => (
              <article
                key={eq.id}
                className="border border-light-outline-variant rounded-md p-4 flex flex-col gap-1.5 bg-light-surface"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-title font-semibold text-sm text-light-on-surface">
                    {eq.tripType} · {eq.preferredCar}
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant">{eq.id}</span>
                </div>
                <p className="text-xs text-light-on-surface-variant tabular-nums">
                  {eq.pickupArea ? `${eq.pickupArea} · ` : ''}
                  {eq.startDate}
                  {eq.endDate ? ` to ${eq.endDate}` : ''} · {eq.duration}
                </p>
                {eq.notes && (
                  <p className="text-xs text-light-on-surface-variant leading-relaxed pt-1">
                    {eq.notes}
                  </p>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
