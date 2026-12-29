import { useState } from 'react';
import {
  BadgeCheck,
  Car,
  CheckCircle2,
  MailCheck,
  MessageCircle,
  Phone,
  Printer,
  ReceiptText,
  Truck,
  X,
} from 'lucide-react';
import { BRAND_TAGLINE, DoraLogoMark } from './DoraLogo';
import { PHONE_DISPLAY, PHONE_HREF, PICKUP_HUBS } from '../data/fleetData';
import type { BookingRecord, QuoteEnquiry } from '../types/booking';
import { formatDisplayDateTime, formatINR } from '../utils/format';

export type ThankYouMode = 'booking' | 'enquiry';

interface ThankYouPageProps {
  mode: ThankYouMode;
  onModeChange: (mode: ThankYouMode) => void;
  booking: BookingRecord | null;
  enquiry: QuoteEnquiry | null;
  onOpenWhatsApp: (message: string) => void;
  onGoHome: () => void;
  onGoToFleet: () => void;
}

function shortDateRange(startStr?: string, endStr?: string): string {
  if (!startStr) return '30 Dec – 01 Jan';
  const parse = (val: string) => {
    const d = new Date(val.includes('T') ? val : `${val}T00:00:00`);
    if (Number.isNaN(d.getTime())) return val;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  };
  const start = parse(startStr);
  const end = endStr ? parse(endStr) : '';
  return end ? `${start} – ${end}` : start;
}

function shortHubName(loc?: string): string {
  if (!loc) return 'Airport T2 Express';
  const found = PICKUP_HUBS.find((h) => h.selectValue === loc);
  if (found) return found.shortLabel;
  return loc;
}

export function ThankYouPage({
  mode,
  onModeChange,
  booking,
  enquiry,
  onOpenWhatsApp,
  onGoHome,
  onGoToFleet,
}: ThankYouPageProps) {
  const [receiptOpen, setReceiptOpen] = useState(false);

  const isEnquiry = mode === 'enquiry';

  const displayBookingId = booking?.id ?? 'DORA-2026-4821';
  const displayEnquiryId = enquiry?.id ?? 'ENQ-2026-1904';
  const displayCar = booking ? booking.carName : 'Hyundai Creta SX (AT)';
  const displayHub = booking ? shortHubName(booking.pickupLocation) : 'Airport T2 Express';
  const displayBookingDates = booking
    ? shortDateRange(booking.pickupDateTime, booking.returnDateTime)
    : '30 Dec – 01 Jan';
  const displayAmountPaid = booking
    ? booking.payableNow ?? booking.totalRentalPayable
    : 11486;

  const displayEnquiryCategory = enquiry
    ? `${enquiry.carCategory ?? enquiry.preferredCar} (${enquiry.tripType})`
    : 'SUV Category (Custom Quote)';
  const displayEnquiryArea = enquiry?.pickupArea ?? 'Mumbai Airport (T1 / T2)';
  const displayEnquiryDates = enquiry
    ? shortDateRange(enquiry.startDate, enquiry.endDate)
    : '02 Jan – 05 Jan';

  const whatsAppPrefill = isEnquiry
    ? `Hi Dora Self Drive! Following up on my enquiry #${displayEnquiryId} for ${displayEnquiryCategory} in ${displayEnquiryArea} (${displayEnquiryDates}).`
    : `Hi Dora Self Drive! Following up on my booking #${displayBookingId} for ${displayCar} (${displayBookingDates}, pickup at ${displayHub}).`;

  return (
    <div className="min-h-screen bg-light-background text-light-on-surface flex flex-col pb-24 md:pb-12">
      {/* Top Brand Header with Booking / Enquiry Mode Switcher */}
      <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
          >
            <DoraLogoMark size={32} />
            <span className="flex flex-col leading-none text-left">
              <span className="font-title font-semibold text-base text-light-on-surface whitespace-nowrap">
                Dora Self Drive
              </span>
              <span className="text-[10.5px] font-medium text-light-on-surface-variant tracking-wide whitespace-nowrap mt-0.5">
                {BRAND_TAGLINE}
              </span>
            </span>
          </button>

          {/* Mode Switcher */}
          <div className="flex items-center gap-1 bg-light-surface-container-low p-1 rounded-full shrink-0">
            <button
              type="button"
              onClick={() => onModeChange('booking')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                !isEnquiry
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Booking
            </button>
            <button
              type="button"
              onClick={() => onModeChange('enquiry')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isEnquiry
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Enquiry
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 md:px-8 pt-6 md:pt-10 flex flex-col gap-5">
        {/* Confirmation Banner */}
        <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 md:p-8 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-success text-on-success flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h1 className="font-headline font-bold text-[22px] leading-[28px] md:text-[28px] md:leading-[34px] text-light-on-surface text-balance">
              {isEnquiry
                ? "Thank you! We've received your enquiry."
                : 'Booking Confirmed! Your car is reserved.'}
            </h1>
            <p className="text-sm text-light-on-surface-variant leading-relaxed text-pretty">
              {isEnquiry
                ? 'Our Mumbai team will call you within 15 minutes with a custom quote.'
                : `We have locked in your ${displayCar} for ${displayHub} pickup.`}
            </p>
          </div>
          <div className="bg-light-surface-container-low px-4 py-2 rounded-md flex items-center gap-2">
            <span className="text-xs font-semibold text-light-on-surface-variant">
              {isEnquiry ? 'Enquiry ID:' : 'Booking ID:'}
            </span>
            <span className="font-mono text-sm font-medium text-light-on-surface tabular-nums">
              #{isEnquiry ? displayEnquiryId : displayBookingId}
            </span>
          </div>
        </section>

        {/* Summary Card */}
        <section className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-6 flex flex-col gap-3.5">
          <h2 className="font-title font-semibold text-base text-light-on-surface">
            {isEnquiry ? 'Enquiry Summary' : 'Reservation Summary'}
          </h2>
          <div className="flex flex-col gap-2.5 border-t border-light-outline-variant pt-3.5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-light-on-surface-variant">Vehicle</span>
              <span className="font-semibold text-light-on-surface text-right">
                {isEnquiry ? displayEnquiryCategory : displayCar}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-light-on-surface-variant">Pickup &amp; Return</span>
              <span className="font-semibold text-light-on-surface text-right tabular-nums">
                {isEnquiry ? displayEnquiryDates : displayBookingDates}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-light-on-surface-variant">Mumbai Hub</span>
              <span className="font-semibold text-light-on-surface text-right">
                {isEnquiry ? displayEnquiryArea : displayHub}
              </span>
            </div>

            {!isEnquiry && (
              <>
                <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-light-outline-variant">
                  <span className="font-title font-semibold text-base text-light-on-surface">
                    {booking?.paymentMode === 'token' ? 'Token Paid' : 'Amount Paid'}
                  </span>
                  <span className="font-headline font-bold text-xl text-success tabular-nums">
                    {formatINR(displayAmountPaid)}
                  </span>
                </div>
                {booking?.paymentMode === 'token' && (
                  <div className="flex items-center justify-between gap-3 text-xs text-light-on-surface-variant">
                    <span>Balance due at pickup</span>
                    <span className="font-semibold text-light-on-surface tabular-nums">
                      {formatINR(Math.max(0, booking.totalRentalPayable - 500))}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* What Happens Next Checklist */}
        <section className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-6 flex flex-col gap-3.5">
          <h2 className="font-title font-semibold text-base text-light-on-surface">
            What Happens Next?
          </h2>
          <ul className="flex flex-col gap-3.5 text-sm text-light-on-surface-variant leading-relaxed">
            <li className="flex items-start gap-2.5">
              <MailCheck className="w-5 h-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <span>Confirmation SMS and email sent to your registered number.</span>
            </li>
            {isEnquiry ? (
              <>
                <li className="flex items-start gap-2.5">
                  <Car className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Our fleet team verifies availability across Mumbai hubs for your trip dates.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Expect a callback within 15 minutes with your custom all-inclusive GST quote.</span>
                </li>
              </>
            ) : (
              <>
                <li className="flex items-start gap-2.5">
                  <BadgeCheck className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Keep your original Driving License and Aadhaar/Passport ready at handover.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Truck className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Delivery executive details shared via WhatsApp 2 hours before pickup.</span>
                </li>
              </>
            )}
          </ul>
        </section>

        {/* Quick Actions */}
        <section className="flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenWhatsApp(whatsAppPrefill)}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 bg-whatsapp text-on-whatsapp px-4 py-2.5 rounded-md text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Us</span>
            </button>
            <a
              href={PHONE_HREF}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 bg-light-surface text-light-on-surface border border-light-outline-variant px-4 py-2.5 rounded-md text-sm font-semibold hover:bg-light-surface-container-low transition-colors"
            >
              <Phone className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <span>Call Support</span>
            </a>
          </div>

          {!isEnquiry && (
            <button
              type="button"
              onClick={() => setReceiptOpen(true)}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-light-secondary text-light-on-secondary px-5 py-2.5 rounded-md text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
            >
              <ReceiptText className="w-4 h-4" aria-hidden="true" />
              <span>View Booking Receipt</span>
            </button>
          )}

          <button
            type="button"
            onClick={onGoHome}
            className="w-full min-h-[46px] inline-flex items-center justify-center bg-light-surface text-light-on-surface border border-light-outline-variant px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            Back to Home / Browse More Cars
          </button>
        </section>
      </main>

      {/* Printable Booking Receipt Modal */}
      {receiptOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-modal-fade"
          onClick={() => setReceiptOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Booking receipt"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90vh] bg-light-surface rounded-t-xl sm:rounded-lg border border-light-outline-variant shadow-2xl flex flex-col overflow-hidden animate-sheet-up"
          >
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-headline font-bold text-lg text-light-on-surface">
                  Tax Invoice &amp; Receipt
                </h3>
                <p className="font-mono text-xs text-light-on-surface-variant">
                  #{displayBookingId}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close receipt"
                onClick={() => setReceiptOpen(false)}
                className="w-9 h-9 rounded-md inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between text-xs text-light-on-surface-variant pb-2 border-b border-light-outline-variant">
                <span className="inline-flex items-center gap-1.5 font-semibold text-light-on-surface">
                  <DoraLogoMark size={18} />
                  <span>Dora Self Drive Cars Mumbai</span>
                </span>
                <span className="font-mono">{PHONE_DISPLAY}</span>
              </div>

              <div className="flex flex-col gap-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Customer</span>
                  <span className="font-semibold text-light-on-surface">
                    {booking?.customerName ?? 'Rohan Kulkarni'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Vehicle</span>
                  <span className="font-semibold text-light-on-surface">{displayCar}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Pickup</span>
                  <span className="font-semibold text-light-on-surface tabular-nums text-right">
                    {booking ? formatDisplayDateTime(booking.pickupDateTime) : '30 Dec, 09:00 AM'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Return</span>
                  <span className="font-semibold text-light-on-surface tabular-nums text-right">
                    {booking ? formatDisplayDateTime(booking.returnDateTime) : '01 Jan, 09:00 AM'}
                  </span>
                </div>
              </div>

              <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-1.5 text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Base Rental Fare</span>
                  <span>{formatINR(booking?.baseAmount ?? 4998)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Add-ons &amp; Delivery</span>
                  <span>{formatINR((booking?.addOnAmount ?? 499) + (booking?.deliveryFee ?? 0))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Refundable Security Deposit</span>
                  <span>{formatINR(booking?.securityDeposit ?? 5000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">GST (18%)</span>
                  <span>{formatINR(booking?.gstAmount ?? 989)}</span>
                </div>
                {booking?.promoDiscount ? (
                  <div className="flex justify-between text-success font-semibold">
                    <span>Promo ({booking.promoCode})</span>
                    <span>-{formatINR(booking.promoDiscount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between pt-2 border-t border-light-outline-variant text-sm font-bold text-light-on-surface">
                  <span>Total Payable</span>
                  <span>{formatINR(booking?.totalRentalPayable ?? 11486)}</span>
                </div>
                <div className="flex justify-between text-success font-semibold">
                  <span>Paid Now</span>
                  <span>{formatINR(displayAmountPaid)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="mt-2 min-h-[42px] w-full bg-light-secondary text-light-on-secondary rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating WhatsApp Button */}
      <button
        type="button"
        aria-label="Chat on WhatsApp"
        onClick={() => onOpenWhatsApp(whatsAppPrefill)}
        className="fixed bottom-[76px] md:bottom-6 right-4 md:right-6 z-40 w-12 h-12 rounded-full bg-whatsapp text-on-whatsapp shadow-lg flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer"
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
      </button>

      {/* Sticky Mobile Bottom Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface border-t border-light-outline-variant px-3 py-2 grid grid-cols-3 gap-2 shadow-md">
        <a
          href={PHONE_HREF}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-light-surface-container-low text-light-on-surface border border-light-outline-variant rounded-md text-sm font-semibold"
        >
          <Phone className="w-4 h-4 text-light-primary" aria-hidden="true" />
          <span>Call</span>
        </a>
        <button
          type="button"
          onClick={() => onOpenWhatsApp(whatsAppPrefill)}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-whatsapp text-on-whatsapp rounded-md text-sm font-semibold cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </button>
        <button
          type="button"
          onClick={onGoToFleet}
          className="min-h-[44px] inline-flex items-center justify-center bg-light-primary text-light-on-primary rounded-md text-sm font-semibold cursor-pointer"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
