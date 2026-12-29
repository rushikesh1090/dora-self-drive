/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  Infinity as InfinityIcon,
  Truck,
  ReceiptText,
  Headphones,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { FleetExplorer } from './components/FleetExplorer';
import { FleetPage } from './components/FleetPage';
import { BookingPage } from './components/BookingPage';
import { EnquiryPage } from './components/EnquiryPage';
import { ThankYouPage, type ThankYouMode } from './components/ThankYouPage';
import { HubsSection } from './components/HubsSection';
import { ReviewsSection } from './components/ReviewsSection';
import { WhatsAppModal } from './components/WhatsAppModal';
import { MyTripsDrawer } from './components/MyTripsDrawer';
import { FaqModal } from './components/FaqModal';
import { DoraLogo } from './components/DoraLogo';
import { BrandLogoModal } from './components/BrandLogoModal';
import {
  FLEET_CARS,
  INITIAL_REVIEWS,
  PHONE_DISPLAY,
  PHONE_HREF,
  SELECT_LOCATIONS,
} from './data/fleetData';
import type {
  AppPage,
  BookingRecord,
  Car,
  Hub,
  QuoteEnquiry,
  Review,
  SearchParams,
} from './types/booking';
import { getDefaultDateRange } from './utils/format';

const STORAGE_KEYS = {
  bookings: 'dora_mumbai_bookings_v1',
  enquiries: 'dora_mumbai_enquiries_v1',
  reviews: 'dora_mumbai_reviews_v1',
};

function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [searchParams, setSearchParams] = useState<SearchParams>(() => {
    const defaults = getDefaultDateRange();
    return {
      pickupLocation: SELECT_LOCATIONS[0],
      sameDropoff: true,
      dropoffLocation: '',
      pickupDateTime: defaults.pickup,
      returnDateTime: defaults.returnDate,
      kmPlan: 'unlimited',
    };
  });

  const [currentPage, setCurrentPage] = useState<AppPage>(() => {
    if (window.location.hash === '#our-fleet') return 'fleet';
    if (window.location.hash === '#book-now') return 'booking';
    if (window.location.hash === '#enquiry') return 'enquiry';
    if (window.location.hash === '#thank-you') return 'thank-you';
    return 'home';
  });
  const [previousPage, setPreviousPage] = useState<AppPage>('home');
  const [thankYouMode, setThankYouMode] = useState<ThankYouMode>('booking');
  const [latestBooking, setLatestBooking] = useState<BookingRecord | null>(null);
  const [latestEnquiry, setLatestEnquiry] = useState<QuoteEnquiry | null>(null);
  const [hasActiveSearch, setHasActiveSearch] = useState(false);
  const [bookingCar, setBookingCar] = useState<Car | null>(() =>
    window.location.hash === '#book-now' ? (FLEET_CARS[1] ?? FLEET_CARS[0]) : null,
  );
  const [whatsAppMessage, setWhatsAppMessage] = useState<string | null>(null);
  const [myTripsOpen, setMyTripsOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [brandLogoOpen, setBrandLogoOpen] = useState(false);

  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    readLocalStorage<BookingRecord[]>(STORAGE_KEYS.bookings, []),
  );
  const [enquiries, setEnquiries] = useState<QuoteEnquiry[]>(() =>
    readLocalStorage<QuoteEnquiry[]>(STORAGE_KEYS.enquiries, []),
  );
  const [reviews, setReviews] = useState<Review[]>(() =>
    readLocalStorage<Review[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify(enquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [enquiries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#our-fleet') {
        setCurrentPage('fleet');
      } else if (window.location.hash === '#book-now') {
        setBookingCar((prev) => prev ?? FLEET_CARS[1] ?? FLEET_CARS[0]);
        setCurrentPage('booking');
      } else if (window.location.hash === '#enquiry') {
        setCurrentPage('enquiry');
      } else if (window.location.hash === '#thank-you') {
        setCurrentPage('thank-you');
      } else {
        setCurrentPage('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (currentPage === 'booking') {
      document.title = 'Book Now — Dora Self Drive Cars Mumbai';
    } else if (currentPage === 'fleet') {
      document.title = 'Our Fleet — Dora Self Drive Cars Mumbai';
    } else if (currentPage === 'enquiry') {
      document.title = 'Enquiry — Dora Self Drive Cars Mumbai';
    } else if (currentPage === 'thank-you') {
      document.title = 'Thank You — Dora Self Drive Cars Mumbai';
    } else {
      document.title = 'Dora Self Drive Cars — Mumbai';
    }
  }, [currentPage]);

  const navigateTo = (page: AppPage, sectionId?: string) => {
    setCurrentPage(page);
    if (page === 'fleet') {
      window.location.hash = 'our-fleet';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'booking') {
      window.location.hash = 'book-now';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'enquiry') {
      window.location.hash = 'enquiry';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'thank-you') {
      window.location.hash = 'thank-you';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (
      window.location.hash === '#our-fleet' ||
      window.location.hash === '#book-now' ||
      window.location.hash === '#enquiry' ||
      window.location.hash === '#thank-you'
    ) {
      window.history.replaceState(null, '', sectionId ? `#${sectionId}` : window.location.pathname);
    }

    if (sectionId && sectionId !== 'top') {
      window.requestAnimationFrame(() => {
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openBookingPage = (car: Car) => {
    setPreviousPage(
      currentPage === 'booking' || currentPage === 'enquiry' || currentPage === 'thank-you'
        ? 'fleet'
        : currentPage,
    );
    setBookingCar(car);
    navigateTo('booking');
  };

  const openEnquiryPage = () => {
    setPreviousPage(
      currentPage === 'enquiry' || currentPage === 'thank-you' ? 'home' : currentPage,
    );
    navigateTo('enquiry');
  };

  const activeBookingsCount = bookings.filter((b) => b.status === 'Confirmed').length;

  const handleSearch = () => {
    setHasActiveSearch(true);
    navigateTo('fleet');
  };

  const handleSelectHub = (hub: Hub) => {
    setSearchParams((prev) => ({ ...prev, pickupLocation: hub.selectValue }));
    setHasActiveSearch(true);
    navigateTo('fleet');
  };

  const handleConfirmBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
    setLatestBooking(record);
    setThankYouMode('booking');
    navigateTo('thank-you');
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b)),
    );
  };

  const handleAddEnquiry = (enquiry: QuoteEnquiry) => {
    setEnquiries((prev) => [enquiry, ...prev]);
    setLatestEnquiry(enquiry);
    setThankYouMode('enquiry');
    navigateTo('thank-you');
  };

  const handleAddReview = (review: Review) => {
    setReviews((prev) => [review, ...prev]);
  };

  const openDefaultWhatsApp = () => {
    setWhatsAppMessage(
      `Hi Dora Self Drive! I want to check self-drive car availability for pickup at ${searchParams.pickupLocation}. Plan: ${
        searchParams.kmPlan === 'unlimited' ? 'Unlimited Km' : '300 Km/day'
      }.`,
    );
  };

  if (currentPage === 'booking' && bookingCar) {
    return (
      <>
        <BookingPage
          car={bookingCar}
          initialSearch={searchParams}
          onBack={() => navigateTo(previousPage)}
          onConfirmBooking={handleConfirmBooking}
          onOpenWhatsApp={(msg) => setWhatsAppMessage(msg)}
          onOpenMyTrips={() => setMyTripsOpen(true)}
          onOpenFaq={() => setFaqOpen(true)}
          onGoHome={() => navigateTo('home', 'top')}
        />

        {whatsAppMessage !== null && (
          <WhatsAppModal
            initialMessage={whatsAppMessage}
            onClose={() => setWhatsAppMessage(null)}
          />
        )}

        {myTripsOpen && (
          <MyTripsDrawer
            bookings={bookings}
            enquiries={enquiries}
            onClose={() => setMyTripsOpen(false)}
            onCancelBooking={handleCancelBooking}
          />
        )}

        {faqOpen && <FaqModal onClose={() => setFaqOpen(false)} />}
      </>
    );
  }

  if (currentPage === 'enquiry') {
    return (
      <>
        <EnquiryPage
          onBack={() => navigateTo(previousPage === 'booking' ? 'home' : previousPage)}
          onSubmitEnquiry={handleAddEnquiry}
          onOpenWhatsApp={(msg) => setWhatsAppMessage(msg)}
          onOpenMyTrips={() => setMyTripsOpen(true)}
          onGoToFleet={() => navigateTo('fleet')}
          onGoHome={() => navigateTo('home', 'top')}
        />

        {whatsAppMessage !== null && (
          <WhatsAppModal
            initialMessage={whatsAppMessage}
            onClose={() => setWhatsAppMessage(null)}
          />
        )}

        {myTripsOpen && (
          <MyTripsDrawer
            bookings={bookings}
            enquiries={enquiries}
            onClose={() => setMyTripsOpen(false)}
            onCancelBooking={handleCancelBooking}
          />
        )}

        {faqOpen && <FaqModal onClose={() => setFaqOpen(false)} />}
      </>
    );
  }

  if (currentPage === 'thank-you') {
    return (
      <>
        <ThankYouPage
          mode={thankYouMode}
          onModeChange={setThankYouMode}
          booking={latestBooking ?? bookings[0] ?? null}
          enquiry={latestEnquiry ?? enquiries[0] ?? null}
          onOpenWhatsApp={(msg) => setWhatsAppMessage(msg)}
          onGoHome={() => navigateTo('home', 'top')}
          onGoToFleet={() => navigateTo('fleet')}
        />

        {whatsAppMessage !== null && (
          <WhatsAppModal
            initialMessage={whatsAppMessage}
            onClose={() => setWhatsAppMessage(null)}
          />
        )}

        {myTripsOpen && (
          <MyTripsDrawer
            bookings={bookings}
            enquiries={enquiries}
            onClose={() => setMyTripsOpen(false)}
            onCancelBooking={handleCancelBooking}
          />
        )}

        {faqOpen && <FaqModal onClose={() => setFaqOpen(false)} />}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-surface font-body pb-20 md:pb-0">
      <Header
        activePage={currentPage}
        bookingsCount={activeBookingsCount}
        onNavigate={navigateTo}
        onOpenMyTrips={() => setMyTripsOpen(true)}
        onOpenQuote={openEnquiryPage}
      />

      <main className="flex-1">
        {currentPage === 'fleet' ? (
          <FleetPage
            searchParams={searchParams}
            onUpdateSearch={setSearchParams}
            onBookCar={openBookingPage}
            onBackHome={() => navigateTo('home', 'top')}
            onOpenQuote={openEnquiryPage}
          />
        ) : (
          <>
            {/* Hero & Quick Search Card */}
            <SearchForm
              searchParams={searchParams}
              onChange={setSearchParams}
              onSearch={handleSearch}
            />

            {/* Featured & Full Fleet Explorer */}
            <FleetExplorer
              searchParams={searchParams}
              hasActiveSearch={hasActiveSearch}
              onClearSearchBanner={() => setHasActiveSearch(false)}
              onBookCar={openBookingPage}
              onOpenFleetPage={() => navigateTo('fleet')}
            />

        {/* Why Drive with Dora USPs */}
        <section id="usps" className="max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-12 scroll-mt-20">
          <div className="flex flex-col gap-4">
            <h2 className="font-headline font-bold text-[22px] leading-[28px] md:text-[28px] md:leading-[34px] text-light-on-surface">
              Why Drive with Dora
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-1.5">
                <InfinityIcon className="w-5 h-5 text-light-primary mb-0.5" aria-hidden="true" />
                <h3 className="font-title font-semibold text-base text-light-on-surface">Unlimited Km</h3>
                <p className="text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
                  Drive to Lonavala, Pune, or Goa with zero per-km anxiety.
                </p>
              </div>

              <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-1.5">
                <Truck className="w-5 h-5 text-light-primary mb-0.5" aria-hidden="true" />
                <h3 className="font-title font-semibold text-base text-light-on-surface">Doorstep Delivery</h3>
                <p className="text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
                  Home, office, or Mumbai Airport T1/T2 handover in 15 mins.
                </p>
              </div>

              <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-1.5">
                <ReceiptText className="w-5 h-5 text-light-primary mb-0.5" aria-hidden="true" />
                <h3 className="font-title font-semibold text-base text-light-on-surface">Zero Hidden Fees</h3>
                <p className="text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
                  Clear GST, FASTag &amp; refundable deposit shown upfront.
                </p>
              </div>

              <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-1.5">
                <Headphones className="w-5 h-5 text-light-primary mb-0.5" aria-hidden="true" />
                <h3 className="font-title font-semibold text-base text-light-on-surface">24x7 Support</h3>
                <p className="text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
                  Instant Mumbai roadside assistance &amp; WhatsApp helpdesk.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Mumbai Pickup Hubs */}
        <HubsSection
          selectedPickupLocation={searchParams.pickupLocation}
          onSelectHub={handleSelectHub}
        />

        {/* Customer Reviews */}
        <ReviewsSection reviews={reviews} onAddReview={handleAddReview} />

        {/* Custom Quote / Corporate & Wedding Banner */}
        <section id="enquiry-cta" className="max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-12 scroll-mt-20">
          <div className="bg-accent text-on-accent rounded-md p-5 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex flex-col gap-1.5 max-w-xl">
              <h2 className="font-headline font-bold text-xl md:text-2xl text-on-accent">
                Outstation, Wedding or Monthly Plan?
              </h2>
              <p className="text-sm text-on-accent/90 leading-relaxed">
                Get a custom Mumbai quote in 15 minutes with zero obligation.
              </p>
            </div>
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 w-full md:w-auto">
              <button
                type="button"
                onClick={openEnquiryPage}
                className="flex-1 md:flex-initial min-h-[44px] bg-light-primary text-light-on-primary px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-light-on-primary-container transition-colors whitespace-nowrap cursor-pointer"
              >
                Get Free Quote
              </button>
              <button
                type="button"
                onClick={openDefaultWhatsApp}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-whatsapp text-on-whatsapp px-5 py-2.5 rounded-md text-sm font-semibold hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-10 md:mt-14 border-t border-light-outline-variant bg-light-surface">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <DoraLogo markSize={34} showTagline />
            <a
              href={PHONE_HREF}
              className="font-mono text-sm font-medium text-light-on-surface-variant hover:text-light-primary"
            >
              {PHONE_DISPLAY}
            </a>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:gap-x-8 gap-y-2.5 text-sm text-light-on-surface-variant">
            <button
              type="button"
              onClick={() => navigateTo('fleet')}
              className="text-left hover:text-light-on-surface cursor-pointer"
            >
              Our Fleet
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'usps')}
              className="text-left hover:text-light-on-surface cursor-pointer"
            >
              Pricing &amp; Tariff
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'hubs')}
              className="text-left hover:text-light-on-surface cursor-pointer"
            >
              Mumbai Locations
            </button>
            <button
              type="button"
              onClick={() => setFaqOpen(true)}
              className="text-left hover:text-light-on-surface cursor-pointer"
            >
              FAQs &amp; Policies
            </button>
            <button
              type="button"
              onClick={() => setMyTripsOpen(true)}
              className="text-left hover:text-light-on-surface cursor-pointer"
            >
              My Trips
            </button>
            <button
              type="button"
              onClick={() => setBrandLogoOpen(true)}
              className="text-left hover:text-light-on-surface cursor-pointer"
            >
              Brand Logo
            </button>
          </div>
          <p className="text-xs font-semibold text-light-on-surface-variant">
            © 2026 Dora Self Drive Cars Mumbai. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp Button (Desktop & Mobile above sticky bar) */}
      <button
        type="button"
        aria-label="Chat on WhatsApp"
        onClick={openDefaultWhatsApp}
        className="fixed bottom-[76px] md:bottom-6 right-4 md:right-6 z-40 w-12 h-12 rounded-full bg-whatsapp text-on-whatsapp shadow-lg flex items-center justify-center transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-whatsapp focus-visible:ring-offset-2 cursor-pointer"
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
      </button>

      {/* Sticky Mobile Bottom Bar (compact <= 64px height to respect mobile sticky cap) */}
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
          onClick={openDefaultWhatsApp}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-whatsapp text-on-whatsapp rounded-md text-sm font-semibold cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (currentPage === 'fleet') {
              document.getElementById('fleet-catalog')?.scrollIntoView({ behavior: 'smooth' });
            } else {
              navigateTo('fleet');
            }
          }}
          className="min-h-[44px] inline-flex items-center justify-center bg-light-primary text-light-on-primary rounded-md text-sm font-semibold cursor-pointer"
        >
          Book Now
        </button>
      </div>

      {/* Modals & Drawers */}

      {whatsAppMessage !== null && (
        <WhatsAppModal
          initialMessage={whatsAppMessage}
          onClose={() => setWhatsAppMessage(null)}
        />
      )}

      {myTripsOpen && (
        <MyTripsDrawer
          bookings={bookings}
          enquiries={enquiries}
          onClose={() => setMyTripsOpen(false)}
          onCancelBooking={handleCancelBooking}
        />
      )}

      {faqOpen && <FaqModal onClose={() => setFaqOpen(false)} />}

      {brandLogoOpen && <BrandLogoModal onClose={() => setBrandLogoOpen(false)} />}
    </div>
  );
}
