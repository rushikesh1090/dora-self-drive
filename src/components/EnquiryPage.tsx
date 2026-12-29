import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, MessageCircle, Phone } from 'lucide-react';
import { PHONE_DISPLAY, PHONE_HREF } from '../data/fleetData';
import type { QuoteEnquiry } from '../types/booking';
import { generateEnquiryReference } from '../utils/format';

interface EnquiryPageProps {
  onBack: () => void;
  onSubmitEnquiry: (enquiry: QuoteEnquiry) => void;
  onOpenWhatsApp: (message: string) => void;
  onOpenMyTrips: () => void;
  onGoToFleet: () => void;
  onGoHome: () => void;
}

const CAR_CATEGORIES = ['Hatchback', 'Sedan', 'SUV', 'Luxury', 'Any'];

const ENQUIRY_TYPES = [
  'Local Mumbai',
  'Outstation',
  'Airport',
  'Long-Term / Monthly',
  'Corporate',
];

const MUMBAI_AREAS = [
  'Mumbai Airport (T1 / T2)',
  'Andheri East / West',
  'Bandra / Khar',
  'Powai / Chandivali',
  'Thane West',
  'Navi Mumbai (Vashi / Nerul)',
  'South Mumbai (Colaba / Worli)',
];

function defaultDateOffset(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}

function formatReadableDate(iso: string): string {
  if (!iso) return '';
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function EnquiryPage({
  onBack,
  onSubmitEnquiry,
  onOpenWhatsApp,
  onOpenMyTrips,
  onGoToFleet,
  onGoHome,
}: EnquiryPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [carCategory, setCarCategory] = useState(CAR_CATEGORIES[0]);
  const [enquiryType, setEnquiryType] = useState(ENQUIRY_TYPES[0]);
  const [pickupArea, setPickupArea] = useState(MUMBAI_AREAS[0]);
  const [startDate, setStartDate] = useState(() => defaultDateOffset(3));
  const [endDate, setEndDate] = useState(() => defaultDateOffset(6));
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState<QuoteEnquiry | null>(null);

  const dateInvalid = useMemo(() => {
    if (!startDate || !endDate) return false;
    return endDate < startDate;
  }, [startDate, endDate]);

  const tripDaysLabel = useMemo(() => {
    const start = new Date(`${startDate}T00:00:00`).getTime();
    const end = new Date(`${endDate}T00:00:00`).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 'Flexible';
    const diffDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
    return `${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;
  }, [startDate, endDate]);

  const buildWhatsAppDraft = (refId?: string) => {
    const header = refId ? `Hi Dora Self Drive! My enquiry ${refId}:` : 'Hi Dora Self Drive! I need a custom quote:';
    return `${header} ${carCategory} for ${enquiryType}, pickup around ${pickupArea} from ${formatReadableDate(startDate)} to ${formatReadableDate(endDate)}${notes.trim() ? `. Notes: ${notes.trim()}` : '.'}`;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const digitsOnly = phone.replace(/\D/g, '');
    if (!name.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (digitsOnly.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (dateInvalid) {
      setFormError('Trip end date must be on or after the start date.');
      return;
    }

    const record: QuoteEnquiry = {
      id: generateEnquiryReference(),
      createdAt: new Date().toISOString(),
      tripType: enquiryType,
      preferredCar: carCategory,
      carCategory,
      pickupArea,
      startDate,
      endDate,
      duration: tripDaysLabel,
      name: name.trim(),
      phone: digitsOnly.slice(-10),
      email: email.trim() || undefined,
      notes: notes.trim(),
    };

    onSubmitEnquiry(record);
    setSubmitted(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-light-background text-light-on-surface flex flex-col pb-24 md:pb-12">
      {/* Focused Header */}
      <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to home"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex flex-col min-w-0">
              <h1 className="font-title font-semibold text-base text-light-on-surface leading-tight truncate">
                Request a Free Quote
              </h1>
              <span className="text-xs font-semibold text-light-on-surface-variant truncate">
                Mumbai Callback in 15 Mins
              </span>
            </div>
          </div>

          <a
            href={PHONE_HREF}
            className="inline-flex items-center gap-1.5 bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-3 py-2 min-h-[38px] rounded-md text-xs font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
            <span>Call</span>
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-8 pt-5 md:pt-8">
        {submitted ? (
          <div className="max-w-xl mx-auto flex flex-col gap-5">
            <section className="bg-light-surface border border-light-outline-variant rounded-md p-5 md:p-6 flex items-start gap-3.5">
              <span className="w-10 h-10 rounded-full bg-success text-on-success flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h2 className="font-headline font-bold text-xl text-light-on-surface">
                  Enquiry Received
                </h2>
                <p className="text-sm text-light-on-surface-variant leading-relaxed">
                  Reference <span className="font-mono font-medium text-light-on-surface">{submitted.id}</span> is saved. Our Mumbai fleet desk will call{' '}
                  <span className="font-mono font-medium text-light-on-surface">+91 {submitted.phone}</span> within 15 minutes with a custom tariff.
                </p>
              </div>
            </section>

            <section className="bg-light-surface border border-light-outline-variant rounded-md divide-y divide-light-outline-variant text-sm">
              <div className="flex justify-between gap-4 px-5 py-3.5">
                <span className="text-light-on-surface-variant">Category &amp; Type</span>
                <span className="font-semibold text-light-on-surface text-right">
                  {submitted.carCategory} · {submitted.tripType}
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5">
                <span className="text-light-on-surface-variant">Pickup Area</span>
                <span className="font-semibold text-light-on-surface text-right">
                  {submitted.pickupArea}
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5">
                <span className="text-light-on-surface-variant">Trip Dates</span>
                <span className="font-semibold text-light-on-surface text-right tabular-nums">
                  {formatReadableDate(submitted.startDate)} – {formatReadableDate(submitted.endDate ?? submitted.startDate)} ({submitted.duration})
                </span>
              </div>
              {submitted.notes && (
                <div className="flex justify-between gap-4 px-5 py-3.5">
                  <span className="text-light-on-surface-variant">Notes</span>
                  <span className="text-light-on-surface text-right max-w-xs">{submitted.notes}</span>
                </div>
              )}
            </section>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => onOpenWhatsApp(buildWhatsAppDraft(submitted.id))}
                className="flex-1 min-h-[46px] bg-whatsapp text-on-whatsapp rounded-md text-sm font-semibold px-4 inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Follow up on WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={onOpenMyTrips}
                className="flex-1 min-h-[46px] bg-light-secondary text-light-on-secondary rounded-md text-sm font-semibold px-4 hover:opacity-95 transition-opacity cursor-pointer"
              >
                View My Enquiries
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="min-h-[46px] bg-light-surface border border-light-outline-variant text-light-on-surface rounded-md text-sm font-semibold px-4 hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                Home
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Intro Copy */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <h2 className="font-headline font-bold text-[22px] leading-[28px] md:text-[30px] md:leading-[36px] tracking-[-0.02em] text-light-on-surface text-balance">
                Custom Mumbai Rental Enquiry
              </h2>
              <p className="text-sm md:text-base text-light-on-surface-variant leading-relaxed text-pretty">
                For outstation trips, weddings, corporate fleets, or monthly self-drive subscriptions.
              </p>

              <div className="hidden lg:flex flex-col gap-3 pt-4 border-t border-light-outline-variant mt-2 text-sm text-light-on-surface-variant">
                <p>
                  <span className="font-semibold text-light-on-surface">15-min callback:</span> Clear all-inclusive GST quote with zero hidden charges.
                </p>
                <p>
                  <span className="font-semibold text-light-on-surface">Direct desk:</span>{' '}
                  <a href={PHONE_HREF} className="font-mono font-medium text-light-on-surface hover:text-light-primary">
                    {PHONE_DISPLAY}
                  </a>
                </p>
              </div>
            </div>

            {/* Enquiry Form Card */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md shadow-sm p-4 md:p-6 flex flex-col gap-4"
            >
              {/* Full Name */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">Full name *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {/* Mobile Number */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">Mobile number (10-digit) *</span>
                <input
                  type="tel"
                  required
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9820411223"
                  className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {/* Email Address */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">Email address (optional)</span>
                <input
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {/* Car Category & Enquiry Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">Car category *</span>
                  <select
                    required
                    value={carCategory}
                    onChange={(e) => setCarCategory(e.target.value)}
                    className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    {CAR_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">Enquiry type *</span>
                  <select
                    required
                    value={enquiryType}
                    onChange={(e) => setEnquiryType(e.target.value)}
                    className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    {ENQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Pickup Area in Mumbai */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">Pickup area in Mumbai *</span>
                <select
                  required
                  value={pickupArea}
                  onChange={(e) => setPickupArea(e.target.value)}
                  className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  {MUMBAI_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </label>

              {/* Trip Start & End Dates */}
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">Trip start date *</span>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-xs sm:text-sm tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">Trip end date *</span>
                  <input
                    type="date"
                    required
                    value={endDate}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-xs sm:text-sm tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              {/* Additional Notes */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">Additional notes (optional)</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Need doorstep delivery in Powai at 7 AM"
                  className="w-full bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline resize-none focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {formError && (
                <p role="alert" className="text-xs font-semibold text-light-error bg-light-error-container/50 rounded-sm px-3 py-2">
                  {formError}
                </p>
              )}

              {/* Primary CTA */}
              <button
                type="submit"
                className="w-full min-h-[46px] inline-flex items-center justify-center bg-light-primary text-light-on-primary px-6 py-3 rounded-md text-sm font-semibold transition-colors hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 cursor-pointer"
              >
                Request a Call Back / Get Free Quote
              </button>

              {/* Secondary WhatsApp CTA */}
              <button
                type="button"
                onClick={() => onOpenWhatsApp(buildWhatsAppDraft())}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-whatsapp text-on-whatsapp px-5 py-3 rounded-md text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat on WhatsApp for Instant Quotes</span>
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Floating WhatsApp Button */}
      <button
        type="button"
        aria-label="Chat on WhatsApp"
        onClick={() => onOpenWhatsApp(buildWhatsAppDraft())}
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
          onClick={() => onOpenWhatsApp(buildWhatsAppDraft())}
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
