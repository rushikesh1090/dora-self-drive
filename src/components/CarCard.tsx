import { useState } from 'react';
import { CarFront, Star } from 'lucide-react';
import type { Car, KmPlan } from '../types/booking';
import { formatINR } from '../utils/format';

interface CarCardProps {
  car: Car;
  kmPlan: KmPlan;
  days: number;
  onBook: (car: Car) => void;
}

const HIGHLIGHT_STYLES: Record<Car['highlightTone'], string> = {
  success: 'text-success',
  primary: 'text-light-primary',
  neutral: 'text-light-on-surface-variant',
  tertiary: 'text-light-tertiary',
};

export function CarCard({ car, kmPlan, days, onBook }: CarCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const dailyRate = kmPlan === 'unlimited' ? car.priceUnlimitedPerDay : car.price300KmPerDay;
  const planLabel = kmPlan === 'unlimited' ? 'Unlimited km' : '300 km/day';

  return (
    <article className="bg-light-surface border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col h-full transition-shadow duration-150 hover:shadow-md">
      {/* Clickable image slot with resilient fallback */}
      <button
        type="button"
        onClick={() => onBook(car)}
        aria-label={`View details and book ${car.name}`}
        className="relative w-full aspect-[16/10] bg-light-surface-container-low overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary"
      >
        {!imgFailed ? (
          <img
            src={car.imageUrl}
            alt={car.imageAlt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-light-surface-container text-light-on-surface-variant p-4">
            <CarFront className="w-9 h-9 text-light-outline" aria-hidden="true" />
            <span className="text-xs font-semibold text-center">{car.name}</span>
          </div>
        )}
      </button>

      {/* Card Body */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1 min-w-0">
            <h3 className="font-title font-semibold text-base text-light-on-surface leading-snug truncate">
              {car.name}
            </h3>
            <p className="text-xs sm:text-sm text-light-on-surface-variant leading-snug">
              {car.category} · {car.transmission} · {car.fuel} · {car.seats} Seats
            </p>
          </div>
          <span className={`text-xs font-semibold whitespace-nowrap shrink-0 pt-0.5 ${HIGHLIGHT_STYLES[car.highlightTone]}`}>
            {car.highlightLabel}
          </span>
        </div>

        {/* Quiet inline rating & availability row */}
        <div className="flex items-center gap-2 text-xs text-light-on-surface-variant tabular-nums">
          <span className="inline-flex items-center gap-1 font-semibold text-light-on-surface">
            <Star className="w-3.5 h-3.5 text-rating fill-rating" aria-hidden="true" />
            {car.rating.toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{car.availableUnits} ready</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{car.mileageNote}</span>
        </div>

        {/* Price & Action Footer */}
        <div className="mt-auto pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1">
              <span className="font-headline font-bold text-xl text-light-on-surface tabular-nums">
                {formatINR(dailyRate)}
              </span>
              <span className="text-xs font-semibold text-light-on-surface-variant whitespace-nowrap">
                /day · {planLabel}
              </span>
            </div>
            {days > 1 && (
              <span className="text-[11px] text-light-on-surface-variant tabular-nums">
                {formatINR(dailyRate * days)} for {days} days (excl. GST)
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onBook(car)}
            className="min-h-[40px] bg-light-primary text-light-on-primary px-4 py-2 rounded-md text-sm font-semibold transition-colors hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Now
          </button>
        </div>
      </div>
    </article>
  );
}
