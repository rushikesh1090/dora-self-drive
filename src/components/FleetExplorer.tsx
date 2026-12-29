import { useMemo } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { FLEET_CARS, PICKUP_HUBS, TOTAL_FLEET_COUNT } from '../data/fleetData';
import type { Car, SearchParams } from '../types/booking';
import { CarCard } from './CarCard';
import { calculateTripDays, formatDisplayDateTime } from '../utils/format';

interface FleetExplorerProps {
  searchParams: SearchParams;
  hasActiveSearch: boolean;
  onClearSearchBanner: () => void;
  onBookCar: (car: Car) => void;
  onOpenFleetPage: () => void;
}

export function FleetExplorer({
  searchParams,
  hasActiveSearch,
  onClearSearchBanner,
  onBookCar,
  onOpenFleetPage,
}: FleetExplorerProps) {
  const days = useMemo(
    () => calculateTripDays(searchParams.pickupDateTime, searchParams.returnDateTime),
    [searchParams.pickupDateTime, searchParams.returnDateTime],
  );

  const selectedHub = useMemo(
    () => PICKUP_HUBS.find((h) => h.selectValue === searchParams.pickupLocation),
    [searchParams.pickupLocation],
  );

  const featuredCars = useMemo(() => FLEET_CARS.filter((c) => c.featured), []);

  return (
    <section id="fleet" className="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 scroll-mt-20">
      <div className="flex flex-col gap-4">
        {/* Heading Row */}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-headline font-bold text-[22px] leading-[28px] md:text-[28px] md:leading-[34px] text-light-on-surface">
            Featured Mumbai Fleet
          </h2>
          <span className="text-xs font-semibold text-light-primary tabular-nums">
            {selectedHub ? `${selectedHub.availableCars} ready at ${selectedHub.shortLabel}` : `${TOTAL_FLEET_COUNT} cars ready`}
          </span>
        </div>

        {/* Active Search Context Strip */}
        {hasActiveSearch && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-light-surface border border-light-outline-variant rounded-md text-xs text-light-on-surface-variant animate-modal-fade">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold text-light-on-surface">{searchParams.pickupLocation}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {formatDisplayDateTime(searchParams.pickupDateTime)} to {formatDisplayDateTime(searchParams.returnDateTime)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-light-primary">
                {searchParams.kmPlan === 'unlimited' ? 'Unlimited Km' : '300 Km/day'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClearSearchBanner}
              aria-label="Clear search banner"
              className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-light-on-surface font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Dismiss</span>
            </button>
          </div>
        )}

        {/* Featured Cars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {featuredCars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              kmPlan={searchParams.kmPlan}
              days={days}
              onBook={onBookCar}
            />
          ))}
        </div>

        {/* Explore Full Fleet Button — navigates to dedicated Our Mumbai Fleet page */}
        <div className="pt-1">
          <button
            type="button"
            onClick={onOpenFleetPage}
            className="w-full md:w-auto md:min-w-[280px] min-h-[46px] inline-flex items-center justify-center gap-2 bg-light-surface text-light-on-surface border border-light-outline-variant px-5 py-3 rounded-md text-sm font-semibold transition-colors hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary whitespace-nowrap cursor-pointer"
          >
            <span>Explore Full Fleet ({TOTAL_FLEET_COUNT} Cars)</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
