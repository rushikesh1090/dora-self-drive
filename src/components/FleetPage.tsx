import { useMemo, useState } from 'react';
import { Calendar, CarFront, ArrowLeft, X, Check } from 'lucide-react';
import { FLEET_CARS, PICKUP_HUBS, SELECT_LOCATIONS } from '../data/fleetData';
import type { Car, SearchParams } from '../types/booking';
import { calculateTripDays, formatDisplayDateTime, formatINR } from '../utils/format';

interface FleetPageProps {
  searchParams: SearchParams;
  onUpdateSearch: (next: SearchParams) => void;
  onBookCar: (car: Car) => void;
  onBackHome: () => void;
  onOpenQuote: () => void;
}

type CarTypeFilter = 'all' | 'Hatchback' | 'Sedan' | 'SUV' | 'MUV';
type GearboxFilter = 'all' | 'Manual' | 'Automatic';
type FuelFilter = 'all' | 'Petrol' | 'Diesel' | 'EV';
type SeatsFilter = 'all' | '4' | '5' | '7';

const FLEET_ORDER = [
  'swift-vxi',
  'honda-city',
  'creta-sx',
  'nexon-ev',
  'innova-crysta',
  'thar-lx',
];

const HIGHLIGHT_STYLES: Record<Car['highlightTone'], string> = {
  success: 'text-success',
  primary: 'text-light-primary',
  neutral: 'text-light-on-surface-variant',
  tertiary: 'text-light-tertiary',
};

function shortLocationLabel(value: string): string {
  const hub = PICKUP_HUBS.find((h) => h.selectValue === value);
  if (hub) return hub.shortLabel;
  if (value.toLowerCase().includes('doorstep')) return 'Doorstep';
  return value;
}

export function FleetPage({
  searchParams,
  onUpdateSearch,
  onBookCar,
  onBackHome,
  onOpenQuote,
}: FleetPageProps) {
  const [activeType, setActiveType] = useState<CarTypeFilter>('all');
  const [gearbox, setGearbox] = useState<GearboxFilter>('all');
  const [fuel, setFuel] = useState<FuelFilter>('all');
  const [seats, setSeats] = useState<SeatsFilter>('all');
  const [editTripOpen, setEditTripOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Draft state for inline trip editor
  const [draftSearch, setDraftSearch] = useState<SearchParams>(searchParams);

  const openEditor = () => {
    setDraftSearch(searchParams);
    setEditTripOpen(true);
  };

  const applyTripEdit = () => {
    const start = new Date(draftSearch.pickupDateTime).getTime();
    const end = new Date(draftSearch.returnDateTime).getTime();
    if (!Number.isNaN(start) && !Number.isNaN(end) && end <= start) return;
    onUpdateSearch(draftSearch);
    setEditTripOpen(false);
  };

  const draftDateInvalid = useMemo(() => {
    const start = new Date(draftSearch.pickupDateTime).getTime();
    const end = new Date(draftSearch.returnDateTime).getTime();
    return !Number.isNaN(start) && !Number.isNaN(end) && end <= start;
  }, [draftSearch.pickupDateTime, draftSearch.returnDateTime]);

  const tripDays = useMemo(
    () => calculateTripDays(searchParams.pickupDateTime, searchParams.returnDateTime),
    [searchParams.pickupDateTime, searchParams.returnDateTime],
  );

  const orderedCars = useMemo(() => {
    return [...FLEET_CARS].sort((a, b) => {
      const ia = FLEET_ORDER.indexOf(a.id);
      const ib = FLEET_ORDER.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, []);

  const filteredCars = useMemo(() => {
    return orderedCars.filter((car) => {
      const normalizedType = car.category === 'Compact SUV' ? 'SUV' : car.category;
      const normalizedFuel = car.fuel === 'Electric' ? 'EV' : car.fuel;

      const matchType = activeType === 'all' || normalizedType === activeType;
      const matchGearbox = gearbox === 'all' || car.transmission === gearbox;
      const matchFuel = fuel === 'all' || normalizedFuel === fuel;
      const matchSeats = seats === 'all' || String(car.seats) === seats;

      return matchType && matchGearbox && matchFuel && matchSeats;
    });
  }, [orderedCars, activeType, gearbox, fuel, seats]);

  const hasActiveFilters =
    activeType !== 'all' || gearbox !== 'all' || fuel !== 'all' || seats !== 'all';

  const resetFilters = () => {
    setActiveType('all');
    setGearbox('all');
    setFuel('all');
    setSeats('all');
  };

  const typeButtons: CarTypeFilter[] = ['all', 'Hatchback', 'Sedan', 'SUV', 'MUV'];

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-10 flex flex-col gap-5">
      {/* Page Header & Active Trip Summary */}
      <section className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-baseline justify-between gap-3">
          <h1 className="font-headline font-bold text-[22px] leading-[28px] md:text-[32px] md:leading-[38px] tracking-[-0.02em] text-light-on-surface">
            Our Mumbai Fleet
          </h1>
          <span
            id="fleet-count"
            className="text-xs sm:text-sm font-semibold text-light-primary tabular-nums whitespace-nowrap shrink-0"
          >
            {filteredCars.length} {filteredCars.length === 1 ? 'car shown' : 'cars shown'}
          </span>
        </div>

        {/* Active Trip Summary Strip */}
        <div className="bg-light-surface border border-light-outline-variant rounded-md px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-light-on-surface-variant min-w-0">
            <Calendar className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold tabular-nums truncate">
              {formatDisplayDateTime(searchParams.pickupDateTime)} – {formatDisplayDateTime(searchParams.returnDateTime)} ·{' '}
              {shortLocationLabel(searchParams.pickupLocation)} ·{' '}
              {searchParams.kmPlan === 'unlimited' ? 'Unlimited Km' : '300 Km/day'}
            </span>
          </div>
          <button
            type="button"
            onClick={openEditor}
            className="text-xs font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Edit
          </button>
        </div>

        {/* Inline Edit Trip Panel */}
        {editTripOpen && (
          <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-3 shadow-sm animate-modal-fade">
            <div className="flex items-center justify-between">
              <span className="font-title font-semibold text-sm text-light-on-surface">
                Edit trip details
              </span>
              <button
                type="button"
                aria-label="Close trip editor"
                onClick={() => setEditTripOpen(false)}
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface-variant">Pickup location</span>
                <select
                  value={draftSearch.pickupLocation}
                  onChange={(e) => setDraftSearch({ ...draftSearch, pickupLocation: e.target.value })}
                  className="min-h-[40px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-2.5 text-xs focus:border-light-primary focus:outline-none"
                >
                  {SELECT_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface-variant">Pickup date &amp; time</span>
                <input
                  type="datetime-local"
                  value={draftSearch.pickupDateTime}
                  onChange={(e) => setDraftSearch({ ...draftSearch, pickupDateTime: e.target.value })}
                  className="min-h-[40px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-2.5 text-xs tabular-nums focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface-variant">Return date &amp; time</span>
                <input
                  type="datetime-local"
                  value={draftSearch.returnDateTime}
                  min={draftSearch.pickupDateTime}
                  onChange={(e) => setDraftSearch({ ...draftSearch, returnDateTime: e.target.value })}
                  className="min-h-[40px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-2.5 text-xs tabular-nums focus:border-light-primary focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface-variant">Km plan</span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-light-surface-container-low rounded-sm border border-light-outline-variant min-h-[40px]">
                  <button
                    type="button"
                    onClick={() => setDraftSearch({ ...draftSearch, kmPlan: 'unlimited' })}
                    className={`rounded-sm text-[11px] font-semibold transition-colors cursor-pointer ${
                      draftSearch.kmPlan === 'unlimited'
                        ? 'bg-light-secondary text-light-on-secondary'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    Unlimited
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftSearch({ ...draftSearch, kmPlan: '300km' })}
                    className={`rounded-sm text-[11px] font-semibold transition-colors cursor-pointer ${
                      draftSearch.kmPlan === '300km'
                        ? 'bg-light-secondary text-light-on-secondary'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    300 km/day
                  </button>
                </div>
              </div>
            </div>

            {draftDateInvalid && (
              <p role="alert" className="text-xs font-semibold text-light-error">
                Return time must be later than pickup time.
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditTripOpen(false)}
                className="min-h-[38px] px-4 rounded-md border border-light-outline-variant text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={draftDateInvalid}
                onClick={applyTripEdit}
                className="min-h-[38px] px-4 rounded-md bg-light-primary text-light-on-primary text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-light-on-primary-container disabled:opacity-50 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Update Trip</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Filter Bar */}
      <section
        id="filters"
        aria-label="Fleet filters"
        className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        {/* Car Type Chips */}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-light-on-surface-variant">Car type</span>
          <div className="flex flex-wrap gap-1.5">
            {typeButtons.map((type) => {
              const isActive = activeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActiveType(type)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {type === 'all' ? 'All' : type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Gearbox, Fuel & Seats Selects */}
        <div className="grid grid-cols-3 gap-2.5 md:w-[400px] shrink-0">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-on-surface-variant">Gearbox</span>
            <select
              value={gearbox}
              onChange={(e) => setGearbox(e.target.value as GearboxFilter)}
              className="w-full min-h-[40px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-2.5 py-1.5 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              <option value="all">Any</option>
              <option value="Manual">Manual</option>
              <option value="Automatic">Automatic</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-on-surface-variant">Fuel</span>
            <select
              value={fuel}
              onChange={(e) => setFuel(e.target.value as FuelFilter)}
              className="w-full min-h-[40px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-2.5 py-1.5 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              <option value="all">Any</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="EV">EV</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-on-surface-variant">Seats</span>
            <select
              value={seats}
              onChange={(e) => setSeats(e.target.value as SeatsFilter)}
              className="w-full min-h-[40px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-2.5 py-1.5 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              <option value="all">Any</option>
              <option value="4">4 Seats</option>
              <option value="5">5 Seats</option>
              <option value="7">7 Seats</option>
            </select>
          </label>
        </div>
      </section>

      {hasActiveFilters && (
        <div className="flex justify-end -mt-2">
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-light-primary hover:underline cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      )}

      {/* Fleet Listing */}
      <section id="fleet-catalog">
        {filteredCars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {filteredCars.map((car) => {
              const displayType = car.category === 'Compact SUV' ? 'SUV' : car.category;
              const displayFuel = car.fuel === 'Electric' ? 'EV' : car.fuel;
              const dailyRate =
                searchParams.kmPlan === 'unlimited'
                  ? car.priceUnlimitedPerDay
                  : car.price300KmPerDay;
              const weeklyRate =
                searchParams.kmPlan === 'unlimited'
                  ? car.weeklyPriceUnlimited
                  : Math.round((car.weeklyPriceUnlimited * 0.82) / 100) * 100 - 1;
              const imgFailed = failedImages[car.id];

              return (
                <article
                  key={car.id}
                  className="bg-light-surface border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col h-full transition-shadow duration-150 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onBookCar(car)}
                    aria-label={`View details and book ${car.name}`}
                    className="relative w-full aspect-[16/10] bg-light-surface-container-low overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary"
                  >
                    {!imgFailed ? (
                      <img
                        src={car.imageUrl}
                        alt={car.imageAlt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [car.id]: true }))
                        }
                        className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-light-on-surface-variant p-4">
                        <CarFront className="w-9 h-9 text-light-outline" aria-hidden="true" />
                        <span className="text-xs font-semibold text-center">{car.name}</span>
                      </div>
                    )}
                  </button>

                  <div className="p-4 flex flex-col gap-3 flex-1">
                    <header className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-1 min-w-0">
                        <h2 className="font-title font-semibold text-base text-light-on-surface leading-snug truncate">
                          {car.name}
                        </h2>
                        <p className="text-xs sm:text-sm text-light-on-surface-variant">
                          {displayType} · {car.transmission} · {displayFuel} · {car.seats} Seats
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold whitespace-nowrap shrink-0 pt-0.5 ${HIGHLIGHT_STYLES[car.highlightTone]}`}
                      >
                        {car.highlightLabel}
                      </span>
                    </header>

                    {/* Weekly & Deposit Summary Row (from Stitch Our Mumbai Fleet design) */}
                    <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant bg-light-surface-container-low rounded-sm px-3 py-2 tabular-nums">
                      <span>Weekly: {formatINR(weeklyRate)}</span>
                      <span>Deposit: {formatINR(car.securityDeposit)}</span>
                    </div>

                    <footer className="mt-auto pt-2.5 border-t border-light-outline-variant flex items-center justify-between gap-3">
                      <div className="flex flex-col">
                        <div className="flex items-baseline gap-1">
                          <span className="font-headline font-bold text-xl text-light-on-surface tabular-nums">
                            {formatINR(dailyRate)}
                          </span>
                          <span className="text-xs font-semibold text-light-on-surface-variant">
                            /day
                          </span>
                        </div>
                        {tripDays > 1 && (
                          <span className="text-[11px] text-light-on-surface-variant tabular-nums">
                            {formatINR(dailyRate * tripDays)} for {tripDays} days
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onBookCar(car)}
                        className="min-h-[40px] bg-light-primary text-light-on-primary px-4 py-2 rounded-md text-sm font-semibold transition-colors hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Book Now
                      </button>
                    </footer>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Empty Filter State (matches Stitch HTML) */
          <div className="bg-light-surface border border-light-outline-variant rounded-md p-8 md:p-12 flex flex-col items-center text-center gap-3">
            <CarFront className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
            <h2 className="font-title font-semibold text-base text-light-on-surface">
              No cars match those filters
            </h2>
            <p className="text-sm text-light-on-surface-variant max-w-sm">
              Reset filters or ask our Mumbai team for a custom car.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[42px] bg-light-primary text-light-on-primary px-5 py-2 rounded-md text-sm font-semibold hover:bg-light-on-primary-container transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={onOpenQuote}
                className="min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant px-5 py-2 rounded-md text-sm font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                Request Custom Car
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
