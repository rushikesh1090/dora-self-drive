import { useMemo, type FormEvent } from 'react';
import { MapPin, ShieldCheck, Star, Calendar } from 'lucide-react';
import { SELECT_LOCATIONS, PHONE_DISPLAY, PHONE_HREF } from '../data/fleetData';
import type { SearchParams } from '../types/booking';
import { calculateTripDays } from '../utils/format';

interface SearchFormProps {
  searchParams: SearchParams;
  onChange: (next: SearchParams) => void;
  onSearch: () => void;
}

export function SearchForm({ searchParams, onChange, onSearch }: SearchFormProps) {
  const tripDays = useMemo(
    () => calculateTripDays(searchParams.pickupDateTime, searchParams.returnDateTime),
    [searchParams.pickupDateTime, searchParams.returnDateTime],
  );

  const dateInvalid = useMemo(() => {
    const start = new Date(searchParams.pickupDateTime).getTime();
    const end = new Date(searchParams.returnDateTime).getTime();
    return !Number.isNaN(start) && !Number.isNaN(end) && end <= start;
  }, [searchParams.pickupDateTime, searchParams.returnDateTime]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (dateInvalid) return;
    onSearch();
  };

  return (
    <section id="top" className="max-w-6xl mx-auto px-4 md:px-8 pt-4 md:pt-10 pb-2 md:pb-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left / Top Editorial Intro */}
        <div className="lg:col-span-6 flex flex-col gap-4 md:gap-6">
          <div className="flex flex-col gap-2.5">
            <p className="hidden md:flex items-center gap-2 text-xs font-semibold text-light-on-surface-variant">
              <MapPin className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
              <span>Mumbai · Airport T1 &amp; T2 · 6 Pickup Hubs</span>
            </p>
            <h1 className="font-display font-bold text-[28px] leading-[34px] md:text-[44px] md:leading-[50px] tracking-[-0.02em] text-light-on-surface text-balance">
              Drive Mumbai on Your Terms
            </h1>
            <p className="text-sm md:text-base text-light-on-surface-variant leading-relaxed max-w-xl text-pretty">
              Sanitized self-drive cars with doorstep delivery across Mumbai &amp; Airport T1/T2.
            </p>
          </div>

          {/* Desktop-only trust highlights inline below hero copy */}
          <div className="hidden lg:grid grid-cols-3 gap-3 pt-2">
            <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-rating">
                <Star className="w-4 h-4 fill-rating" aria-hidden="true" />
                <span className="font-bold text-base text-light-on-surface tabular-nums">4.8</span>
              </div>
              <span className="text-xs font-semibold text-light-on-surface-variant">Google Rating</span>
            </div>
            <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <span className="font-bold text-base text-light-on-surface tabular-nums">15,400+</span>
              <span className="text-xs font-semibold text-light-on-surface-variant">Mumbai Trips</span>
            </div>
            <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-success">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span className="font-bold text-sm text-light-on-surface">Transparent</span>
              </div>
              <span className="text-xs font-semibold text-light-on-surface-variant">Zero Hidden Fees</span>
            </div>
          </div>

          <p className="hidden lg:block text-xs text-light-on-surface-variant">
            Need help choosing a car? Call our 24x7 Mumbai desk at{' '}
            <a href={PHONE_HREF} className="font-mono font-medium text-light-on-surface hover:text-light-primary underline-offset-2 hover:underline">
              {PHONE_DISPLAY}
            </a>
          </p>
        </div>

        {/* Right / Below Quick Search Card */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            className="bg-light-surface border border-light-outline-variant rounded-lg shadow-sm p-4 md:p-6 flex flex-col gap-4"
          >
            {/* Pickup Location */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-light-on-surface">Pickup location in Mumbai</span>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-light-primary absolute left-3 pointer-events-none" aria-hidden="true" />
                <select
                  value={searchParams.pickupLocation}
                  onChange={(e) => onChange({ ...searchParams, pickupLocation: e.target.value })}
                  className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm pl-9 pr-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  {SELECT_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            {/* Return at same location toggle */}
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[28px]">
                <input
                  type="checkbox"
                  checked={searchParams.sameDropoff}
                  onChange={(e) => onChange({ ...searchParams, sameDropoff: e.target.checked })}
                  className="w-4 h-4 rounded-sm border-light-outline accent-light-primary focus:ring-light-primary"
                />
                <span className="text-sm text-light-on-surface-variant">Return at same location</span>
              </label>
              <span className="text-xs font-semibold text-light-on-surface-variant tabular-nums">
                {tripDays} {tripDays === 1 ? 'day' : 'days'}
              </span>
            </div>

            {/* Optional Drop-off field */}
            {!searchParams.sameDropoff && (
              <label className="flex flex-col gap-1.5 animate-modal-fade">
                <span className="text-xs font-semibold text-light-on-surface">Drop-off location</span>
                <input
                  type="text"
                  required
                  value={searchParams.dropoffLocation}
                  onChange={(e) => onChange({ ...searchParams, dropoffLocation: e.target.value })}
                  placeholder="Enter drop-off hub or Mumbai address"
                  className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
            )}

            {/* Pickup & Return Date/Time Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-light-on-surface-variant" aria-hidden="true" />
                  <span>Pickup date &amp; time</span>
                </span>
                <input
                  type="datetime-local"
                  required
                  value={searchParams.pickupDateTime}
                  onChange={(e) => onChange({ ...searchParams, pickupDateTime: e.target.value })}
                  className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-xs sm:text-sm tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-light-on-surface-variant" aria-hidden="true" />
                  <span>Return date &amp; time</span>
                </span>
                <input
                  type="datetime-local"
                  required
                  value={searchParams.returnDateTime}
                  min={searchParams.pickupDateTime}
                  onChange={(e) => onChange({ ...searchParams, returnDateTime: e.target.value })}
                  className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-xs sm:text-sm tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            {dateInvalid && (
              <p role="alert" className="text-xs font-semibold text-light-error">
                Return time must be later than pickup time.
              </p>
            )}

            {/* Plan Type Segmented Selector */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-xs font-semibold text-light-on-surface-variant whitespace-nowrap">Km plan:</span>
              <div className="flex items-center gap-1 p-1 bg-light-surface-container-low rounded-md border border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => onChange({ ...searchParams, kmPlan: 'unlimited' })}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    searchParams.kmPlan === 'unlimited'
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Unlimited Km
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...searchParams, kmPlan: '300km' })}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    searchParams.kmPlan === '300km'
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  300 Km/day
                </button>
              </div>
            </div>

            {/* Primary CTA */}
            <button
              type="submit"
              disabled={dateInvalid}
              className="w-full min-h-[46px] inline-flex items-center justify-center bg-light-primary text-light-on-primary px-6 py-3 rounded-md text-sm font-semibold transition-colors hover:bg-light-on-primary-container disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
            >
              Search Available Cars
            </button>
          </form>
        </div>
      </div>

      {/* Mobile & Tablet Trust Metrics Strip */}
      <div aria-label="Trust highlights" className="lg:hidden grid grid-cols-3 gap-2.5 mt-5">
        <div className="bg-light-surface border border-light-outline-variant rounded-md p-3 flex flex-col items-center text-center gap-1">
          <div className="flex items-center gap-1 text-rating">
            <Star className="w-4 h-4 fill-rating" aria-hidden="true" />
            <span className="font-bold text-base text-light-on-surface tabular-nums">4.8</span>
          </div>
          <span className="text-[11px] font-semibold text-light-on-surface-variant leading-tight">Google Rating</span>
        </div>

        <div className="bg-light-surface border border-light-outline-variant rounded-md p-3 flex flex-col items-center text-center gap-1">
          <span className="font-bold text-base text-light-on-surface tabular-nums">15,400+</span>
          <span className="text-[11px] font-semibold text-light-on-surface-variant leading-tight">Mumbai Trips</span>
        </div>

        <div className="bg-light-surface border border-light-outline-variant rounded-md p-3 flex flex-col items-center text-center gap-1">
          <ShieldCheck className="w-4 h-4 text-success" aria-hidden="true" />
          <span className="text-[11px] font-semibold text-light-on-surface-variant leading-tight">Zero Hidden Fees</span>
        </div>
      </div>
    </section>
  );
}
