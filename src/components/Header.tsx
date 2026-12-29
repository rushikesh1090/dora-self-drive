import { useState } from 'react';
import { Phone, Menu, X } from 'lucide-react';
import { BRAND_TAGLINE, DoraLogoMark } from './DoraLogo';
import { PHONE_HREF } from '../data/fleetData';
import type { AppPage } from '../types/booking';

interface HeaderProps {
  activePage: AppPage;
  bookingsCount: number;
  onNavigate: (page: AppPage, sectionId?: string) => void;
  onOpenMyTrips: () => void;
  onOpenQuote: () => void;
}

export function Header({
  activePage,
  bookingsCount,
  onNavigate,
  onOpenMyTrips,
  onOpenQuote,
}: HeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNav = (page: AppPage, sectionId?: string) => {
    setDrawerOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={() => handleNav('home', 'top')}
          className="flex items-center gap-2.5 shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md cursor-pointer"
        >
          <DoraLogoMark size={34} />
          <span className="flex flex-col leading-none">
            <span className="font-display font-bold text-base text-light-on-surface tracking-tight whitespace-nowrap shrink-0">
              Dora Self Drive
            </span>
            <span className="text-[11px] font-medium text-light-on-surface-variant tracking-wide whitespace-nowrap mt-1">
              {BRAND_TAGLINE}
            </span>
          </span>
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-semibold text-light-on-surface-variant">
          <button
            type="button"
            onClick={() => handleNav('fleet')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer ${
              activePage === 'fleet'
                ? 'text-light-primary border-light-primary'
                : 'border-transparent hover:text-light-on-surface hover:border-light-primary'
            }`}
          >
            Our Fleet
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'usps')}
            className="hover:text-light-on-surface transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-light-primary cursor-pointer"
          >
            Pricing
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'hubs')}
            className="hover:text-light-on-surface transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-light-primary cursor-pointer"
          >
            Hubs
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'reviews')}
            className="hover:text-light-on-surface transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-light-primary cursor-pointer"
          >
            Reviews
          </button>
          <button
            type="button"
            onClick={onOpenMyTrips}
            className="hover:text-light-on-surface transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-light-primary cursor-pointer"
          >
            {bookingsCount > 0 ? `My Trips (${bookingsCount})` : 'My Trips'}
          </button>
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile Call + Menu */}
          <a
            href={PHONE_HREF}
            className="md:hidden inline-flex items-center gap-1.5 bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold transition-colors hover:bg-light-surface-container whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
            <span>Call</span>
          </a>

          <button
            type="button"
            aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer"
          >
            {drawerOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>

          {/* Desktop Primary Action */}
          <button
            type="button"
            onClick={onOpenQuote}
            className="hidden md:inline-flex items-center justify-center bg-light-primary text-light-on-primary px-4 py-2 min-h-[40px] rounded-md text-sm font-semibold transition-colors hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get Free Quote
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Navigation Drawer */}
      {drawerOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-light-surface border-t border-light-outline-variant px-4 py-3 flex flex-col gap-1 animate-modal-fade"
        >
          <button
            type="button"
            onClick={() => handleNav('home', 'top')}
            className={`text-left text-sm font-semibold py-2.5 border-b border-light-outline-variant/60 cursor-pointer ${
              activePage === 'home' ? 'text-light-primary' : 'text-light-on-surface hover:text-light-primary'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('fleet')}
            className={`text-left text-sm font-semibold py-2.5 border-b border-light-outline-variant/60 cursor-pointer ${
              activePage === 'fleet' ? 'text-light-primary' : 'text-light-on-surface hover:text-light-primary'
            }`}
          >
            Our Fleet
          </button>
          {activePage === 'fleet' ? (
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                document.getElementById('filters')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left text-sm font-semibold text-light-on-surface py-2.5 border-b border-light-outline-variant/60 hover:text-light-primary cursor-pointer"
            >
              Filter by Category
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('home', 'usps')}
                className="text-left text-sm font-semibold text-light-on-surface py-2.5 border-b border-light-outline-variant/60 hover:text-light-primary cursor-pointer"
              >
                Pricing &amp; Plans
              </button>
              <button
                type="button"
                onClick={() => handleNav('home', 'hubs')}
                className="text-left text-sm font-semibold text-light-on-surface py-2.5 border-b border-light-outline-variant/60 hover:text-light-primary cursor-pointer"
              >
                Mumbai Pickup Hubs
              </button>
              <button
                type="button"
                onClick={() => handleNav('home', 'reviews')}
                className="text-left text-sm font-semibold text-light-on-surface py-2.5 border-b border-light-outline-variant/60 hover:text-light-primary cursor-pointer"
              >
                Customer Reviews
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenMyTrips();
            }}
            className="text-left text-sm font-semibold text-light-on-surface py-2.5 border-b border-light-outline-variant/60 hover:text-light-primary cursor-pointer"
          >
            {bookingsCount > 0 ? `My Trips (${bookingsCount})` : 'My Trips'}
          </button>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenQuote();
            }}
            className="text-left text-sm font-semibold text-light-primary py-2.5 cursor-pointer"
          >
            Get Custom Quote / Enquiry
          </button>
        </nav>
      )}
    </header>
  );
}
