import { useState } from 'react';
import { MapPin, Clock, Car, Check } from 'lucide-react';
import { PICKUP_HUBS } from '../data/fleetData';
import type { Hub } from '../types/booking';

interface HubsSectionProps {
  selectedPickupLocation: string;
  onSelectHub: (hub: Hub) => void;
}

export function HubsSection({ selectedPickupLocation, onSelectHub }: HubsSectionProps) {
  const initialHub =
    PICKUP_HUBS.find((h) => h.selectValue === selectedPickupLocation) ?? PICKUP_HUBS[0];
  const [activeHubId, setActiveHubId] = useState<string>(initialHub.id);

  const activeHub = PICKUP_HUBS.find((h) => h.id === activeHubId) ?? PICKUP_HUBS[0];
  const isCurrentPickup = selectedPickupLocation === activeHub.selectValue;

  return (
    <section id="hubs" className="max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-12 scroll-mt-20">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-headline font-bold text-[22px] leading-[28px] md:text-[28px] md:leading-[34px] text-light-on-surface">
            Mumbai Pickup Hubs
          </h2>
          <span className="text-xs font-semibold text-light-on-surface-variant">
            Tap a hub to view address &amp; live cars
          </span>
        </div>

        {/* Interactive Hub Selector Buttons */}
        <div className="flex flex-wrap gap-2">
          {PICKUP_HUBS.map((hub) => {
            const isSelected = hub.id === activeHubId;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => setActiveHubId(hub.id)}
                className={`px-3.5 py-2 min-h-[40px] rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                    : 'bg-light-surface text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                {hub.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Active Hub Detail Card */}
        <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <h3 className="font-title font-semibold text-base text-light-on-surface">
                {activeHub.name}
              </h3>
            </div>
            <p className="text-sm text-light-on-surface-variant leading-relaxed">
              {activeHub.address}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-light-on-surface-variant" aria-hidden="true" />
                {activeHub.hours}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-light-on-surface tabular-nums">
                <Car className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                {activeHub.availableCars} cars ready
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-success font-semibold">{activeHub.handoverTime}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectHub(activeHub)}
            className={`min-h-[42px] px-4 py-2 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCurrentPickup
                ? 'bg-light-surface-container-low text-success border border-light-outline-variant'
                : 'bg-light-primary text-light-on-primary hover:bg-light-on-primary-container'
            }`}
          >
            {isCurrentPickup && <Check className="w-4 h-4" aria-hidden="true" />}
            <span>{isCurrentPickup ? 'Selected for Pickup' : 'Select for Pickup'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
