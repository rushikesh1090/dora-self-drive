import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CarFront,
  Check,
  CreditCard,
  FileUp,
  Lock,
  X,
} from 'lucide-react';
import { DOORSTEP_OPTION, SELECT_LOCATIONS } from '../data/fleetData';
import type { BookingRecord, Car, KmPlan, SearchParams } from '../types/booking';
import {
  calculateTripDays,
  formatDisplayDateTime,
  formatINR,
  generateBookingReference,
} from '../utils/format';

interface BookingPageProps {
  car: Car;
  initialSearch: SearchParams;
  onBack: () => void;
  onConfirmBooking: (booking: BookingRecord) => void;
  onOpenWhatsApp: (message: string) => void;
  onOpenMyTrips: () => void;
  onOpenFaq: () => void;
  onGoHome: () => void;
}

interface CheckoutAddOn {
  id: string;
  label: string;
  price: number;
}

const CHECKOUT_ADDONS: CheckoutAddOn[] = [
  { id: 'airport-express', label: 'Airport T1/T2 Express Handover', price: 499 },
  { id: 'zero-dep', label: 'Zero-Depreciation Protection', price: 599 },
  { id: 'child-seat', label: 'Child Safety Seat', price: 350 },
  { id: 'extra-driver', label: 'Extra Verified Driver', price: 250 },
];

type PackageOption = 'unlimited' | '300km' | '120km';

const PACKAGE_OPTIONS: { value: PackageOption; label: string; adjustment: number; kmPlan: KmPlan }[] = [
  { value: 'unlimited', label: 'Unlimited Km', adjustment: 0, kmPlan: 'unlimited' },
  { value: '300km', label: '300 Km/day (-₹400)', adjustment: -400, kmPlan: '300km' },
  { value: '120km', label: '120 Km/day (-₹700)', adjustment: -700, kmPlan: '300km' },
];

export function BookingPage({
  car,
  initialSearch,
  onBack,
  onConfirmBooking,
  onOpenWhatsApp,
  onOpenMyTrips,
  onOpenFaq,
  onGoHome,
}: BookingPageProps) {
  const [pickupLocation, setPickupLocation] = useState(initialSearch.pickupLocation);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [sameDropoff, setSameDropoff] = useState(initialSearch.sameDropoff);
  const [dropoffLocation, setDropoffLocation] = useState(initialSearch.dropoffLocation);
  const [pickupDateTime, setPickupDateTime] = useState(initialSearch.pickupDateTime);
  const [returnDateTime, setReturnDateTime] = useState(initialSearch.returnDateTime);
  const [packageOption, setPackageOption] = useState<PackageOption>(
    initialSearch.kmPlan === '300km' ? '300km' : 'unlimited',
  );
  const [fuelOption, setFuelOption] = useState('Without Fuel');

  // Step B: Customer Details & KYC
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [dlFileName, setDlFileName] = useState('');
  const [idFileName, setIdFileName] = useState('');

  // Step C: Add-ons, Promo, Payment Mode
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>(() =>
    initialSearch.pickupLocation.toLowerCase().includes('airport') ? ['airport-express'] : [],
  );
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);
  const [paymentMode, setPaymentMode] = useState<'full' | 'token'>('full');
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [formError, setFormError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [confirmedRecord, setConfirmedRecord] = useState<BookingRecord | null>(null);

  const isDoorstep = pickupLocation === DOORSTEP_OPTION;

  const days = useMemo(
    () => calculateTripDays(pickupDateTime, returnDateTime),
    [pickupDateTime, returnDateTime],
  );

  const dateInvalid = useMemo(() => {
    const start = new Date(pickupDateTime).getTime();
    const end = new Date(returnDateTime).getTime();
    return !Number.isNaN(start) && !Number.isNaN(end) && end <= start;
  }, [pickupDateTime, returnDateTime]);

  const activePackage =
    PACKAGE_OPTIONS.find((opt) => opt.value === packageOption) ?? PACKAGE_OPTIONS[0];

  const baseFare = Math.max(999, car.priceUnlimitedPerDay * days + activePackage.adjustment);
  const addOnsFare = selectedAddOns.reduce((sum, id) => {
    const found = CHECKOUT_ADDONS.find((a) => a.id === id);
    return sum + (found ? found.price : 0);
  }, 0);
  const deliveryFee = isDoorstep ? 299 : 0;
  const totalAddOnsAndDelivery = addOnsFare + deliveryFee;
  const fuelSurcharge = fuelOption === 'With Fuel (Full Tank)' ? 600 : 0;
  const gstAmount = Math.round((baseFare + totalAddOnsAndDelivery + fuelSurcharge) * 0.18);
  const promoDiscount = appliedPromo === 'DORA10' ? 500 : 0;
  const fullTotal =
    baseFare + totalAddOnsAndDelivery + fuelSurcharge + car.securityDeposit + gstAmount - promoDiscount;
  const payableNow = paymentMode === 'token' ? 500 : fullTotal;

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      setPromoMessage({ text: 'Enter a promo code to apply.', tone: 'error' });
      return;
    }
    if (code === 'DORA10') {
      setAppliedPromo('DORA10');
      setPromoMessage({ text: 'DORA10 applied — ₹500 off your booking.', tone: 'success' });
    } else {
      setAppliedPromo(null);
      setPromoMessage({ text: 'Invalid code. Try DORA10 for ₹500 off.', tone: 'error' });
    }
  };

  const handleSendOtp = () => {
    if (phone.trim().length < 8) {
      setFormError('Enter a valid mobile number before verifying OTP.');
      return;
    }
    setFormError('');
    setOtpRequested(true);
    setOtpVerified(false);
    setOtpCode('');
  };

  const handleVerifyOtp = () => {
    if (otpCode.trim().length < 4) {
      setFormError('Enter any 4-digit OTP code to confirm verification.');
      return;
    }
    setFormError('');
    setOtpVerified(true);
    setOtpRequested(false);
  };

  const handleFileChange = (kind: 'dl' | 'id') => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (kind === 'dl') setDlFileName(file.name);
    else setIdFileName(file.name);
  };

  const handleConfirm = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (dateInvalid) {
      setFormError('Return date & time must be later than pickup date & time.');
      return;
    }
    if (isDoorstep && !deliveryAddress.trim()) {
      setFormError('Please enter your Mumbai doorstep delivery address.');
      return;
    }
    if (!sameDropoff && !dropoffLocation.trim()) {
      setFormError('Please enter your drop-off hub or address.');
      return;
    }
    if (!fullName.trim()) {
      setFormError('Please enter your full name as printed on your Driving License.');
      return;
    }
    if (phone.trim().length < 8) {
      setFormError('Please enter a valid mobile number.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid email address for your GST invoice.');
      return;
    }
    if (!ageConfirmed) {
      setFormError('Please confirm you are 21+ years old with a valid Driving License.');
      return;
    }
    if (!termsAccepted) {
      setFormError('Please agree to the Rental Agreement, Fuel Policy & Cancellation Terms.');
      return;
    }

    const addOnLabels = CHECKOUT_ADDONS.filter((a) => selectedAddOns.includes(a.id)).map(
      (a) => a.label,
    );
    const kycFiles = [dlFileName, idFileName].filter(Boolean);

    const record: BookingRecord = {
      id: generateBookingReference(),
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      carId: car.id,
      carName: car.name,
      carImageUrl: car.imageUrl,
      carSpecs: `${car.transmission} · ${car.fuel} · ${car.seats} Seats`,
      pickupLocation,
      dropoffLocation: sameDropoff ? pickupLocation : dropoffLocation.trim(),
      pickupDateTime,
      returnDateTime,
      days,
      kmPlan: activePackage.kmPlan,
      packageLabel: activePackage.label.replace(/\s*\(.*\)/, ''),
      fuelOption,
      addOnLabels,
      baseAmount: baseFare,
      addOnAmount: addOnsFare,
      deliveryFee,
      gstAmount,
      promoCode: appliedPromo ?? undefined,
      promoDiscount: promoDiscount > 0 ? promoDiscount : undefined,
      paymentMode,
      payableNow,
      totalRentalPayable: fullTotal,
      securityDeposit: car.securityDeposit,
      kycFiles: kycFiles.length > 0 ? kycFiles : undefined,
      customerName: fullName.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim(),
      licenseNumber: dlFileName ? `Uploaded (${dlFileName})` : 'Verify at pickup',
      deliveryAddress: isDoorstep ? deliveryAddress.trim() : undefined,
    };

    onConfirmBooking(record);
    setConfirmedRecord(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-light-background text-light-on-surface flex flex-col pb-24 lg:pb-12">
      {/* Focused Checkout Header */}
      <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to fleet"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex flex-col min-w-0">
              <h1 className="font-title font-semibold text-base text-light-on-surface leading-tight truncate">
                {confirmedRecord ? 'Booking Confirmed' : 'Complete Your Booking'}
              </h1>
              <span className="text-xs font-semibold text-light-on-surface-variant truncate tabular-nums">
                {confirmedRecord
                  ? `Reference ${confirmedRecord.id}`
                  : `${car.name} · ${days} ${days === 1 ? 'Day' : 'Days'}`}
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success whitespace-nowrap shrink-0">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>SSL Secure</span>
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 md:px-8 pt-5 md:pt-8">
        {confirmedRecord ? (
          <div className="max-w-2xl mx-auto flex flex-col gap-5">
            <section className="bg-light-surface border border-light-outline-variant rounded-md p-5 md:p-6 flex items-start gap-3.5">
              <span className="w-10 h-10 rounded-full bg-success text-on-success flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h2 className="font-headline font-bold text-xl text-light-on-surface">
                  Your {confirmedRecord.carName} is Reserved
                </h2>
                <p className="text-sm text-light-on-surface-variant leading-relaxed">
                  Booking ID <span className="font-mono font-medium text-light-on-surface">{confirmedRecord.id}</span> is saved under{' '}
                  <span className="font-semibold text-light-on-surface">{confirmedRecord.customerName}</span>. Our Mumbai team will coordinate handover on{' '}
                  <span className="font-semibold text-light-on-surface tabular-nums">{confirmedRecord.customerPhone}</span>.
                </p>
              </div>
            </section>

            <section className="bg-light-surface border border-light-outline-variant rounded-md divide-y divide-light-outline-variant text-sm">
              <div className="flex justify-between gap-4 px-5 py-3.5">
                <span className="text-light-on-surface-variant">Pickup</span>
                <span className="font-semibold text-light-on-surface text-right">
                  {confirmedRecord.pickupLocation}
                  <br />
                  <span className="text-xs font-normal text-light-on-surface-variant tabular-nums">
                    {formatDisplayDateTime(confirmedRecord.pickupDateTime)}
                  </span>
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5">
                <span className="text-light-on-surface-variant">Return</span>
                <span className="font-semibold text-light-on-surface text-right">
                  {confirmedRecord.dropoffLocation}
                  <br />
                  <span className="text-xs font-normal text-light-on-surface-variant tabular-nums">
                    {formatDisplayDateTime(confirmedRecord.returnDateTime)}
                  </span>
                </span>
              </div>
              <div className="flex justify-between gap-4 px-5 py-3.5">
                <span className="text-light-on-surface-variant">Plan &amp; Fuel</span>
                <span className="font-semibold text-light-on-surface text-right">
                  {confirmedRecord.packageLabel} · {confirmedRecord.fuelOption}
                </span>
              </div>
              {confirmedRecord.addOnLabels.length > 0 && (
                <div className="flex justify-between gap-4 px-5 py-3.5">
                  <span className="text-light-on-surface-variant">Add-ons</span>
                  <span className="font-semibold text-light-on-surface text-right">
                    {confirmedRecord.addOnLabels.join(', ')}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4 px-5 py-3.5">
                <span className="text-light-on-surface-variant">
                  {confirmedRecord.paymentMode === 'token'
                    ? 'Token Paid Now'
                    : 'Total Paid Now (incl. deposit & GST)'}
                </span>
                <span className="font-headline font-bold text-lg text-light-primary tabular-nums">
                  {formatINR(confirmedRecord.payableNow ?? confirmedRecord.totalRentalPayable)}
                </span>
              </div>
              {confirmedRecord.paymentMode === 'token' && (
                <div className="flex justify-between gap-4 px-5 py-3.5 bg-light-surface-container-low/60">
                  <span className="text-light-on-surface-variant">Balance Due at Pickup</span>
                  <span className="font-semibold text-light-on-surface tabular-nums">
                    {formatINR(Math.max(0, confirmedRecord.totalRentalPayable - 500))}
                  </span>
                </div>
              )}
            </section>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onOpenWhatsApp(
                    `Hi Dora Self Drive! My booking ${confirmedRecord.id} for ${confirmedRecord.carName} (${formatDisplayDateTime(confirmedRecord.pickupDateTime)} to ${formatDisplayDateTime(confirmedRecord.returnDateTime)}) is confirmed. Sharing my KYC documents here.`,
                  )
                }
                className="flex-1 min-h-[46px] bg-whatsapp text-on-whatsapp rounded-md text-sm font-semibold px-5 hover:opacity-95 transition-opacity cursor-pointer"
              >
                Send KYC on WhatsApp
              </button>
              <button
                type="button"
                onClick={onOpenMyTrips}
                className="flex-1 min-h-[46px] bg-light-secondary text-light-on-secondary rounded-md text-sm font-semibold px-5 hover:opacity-95 transition-opacity cursor-pointer"
              >
                View My Trips
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="min-h-[46px] bg-light-surface border border-light-outline-variant text-light-on-surface rounded-md text-sm font-semibold px-5 hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                Home
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Summary Strip (mobile top) + Step A + Step B */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {/* Selected Vehicle Summary Strip */}
              <section className="bg-light-surface border border-light-outline-variant rounded-md p-3.5 md:p-4 flex items-center gap-3.5">
                <div className="w-24 h-16 rounded-sm overflow-hidden bg-light-surface-container-low shrink-0">
                  {!imgFailed ? (
                    <img
                      src={car.imageUrl}
                      alt={car.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-light-outline">
                      <CarFront className="w-6 h-6" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h2 className="font-title font-semibold text-base text-light-on-surface leading-snug truncate">
                    {car.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-light-on-surface-variant truncate">
                    {car.transmission} · {car.fuel} · {car.seats} Seats
                  </p>
                  <span className="text-xs font-semibold text-light-primary tabular-nums">
                    {formatINR(car.priceUnlimitedPerDay)}/day · Refundable deposit {formatINR(car.securityDeposit)}
                  </span>
                </div>
              </section>

              {/* Step A: Trip Details */}
              <section className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold w-6 h-6 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                    A
                  </span>
                  <h2 className="font-headline font-semibold text-lg md:text-xl text-light-on-surface">
                    Trip Details
                  </h2>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">City / Pickup location</span>
                  <select
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    {SELECT_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </label>

                {isDoorstep && (
                  <label className="flex flex-col gap-1.5 animate-modal-fade">
                    <span className="text-xs font-semibold text-light-on-surface">
                      Doorstep delivery address (+₹299)
                    </span>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Building, street, Mumbai pin code"
                      className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                )}

                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={sameDropoff}
                    onChange={(e) => setSameDropoff(e.target.checked)}
                    className="w-4 h-4 rounded-sm border-light-outline accent-light-primary focus:ring-light-primary"
                  />
                  <span className="text-sm text-light-on-surface-variant">Drop-off same as pickup</span>
                </label>

                {!sameDropoff && (
                  <label className="flex flex-col gap-1.5 animate-modal-fade">
                    <span className="text-xs font-semibold text-light-on-surface">Drop-off address</span>
                    <input
                      type="text"
                      required
                      value={dropoffLocation}
                      onChange={(e) => setDropoffLocation(e.target.value)}
                      placeholder="Enter Mumbai drop-off hub or address"
                      className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Pickup date &amp; time</span>
                    <input
                      type="datetime-local"
                      required
                      value={pickupDateTime}
                      onChange={(e) => setPickupDateTime(e.target.value)}
                      className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-xs sm:text-sm tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Return date &amp; time</span>
                    <input
                      type="datetime-local"
                      required
                      value={returnDateTime}
                      min={pickupDateTime}
                      onChange={(e) => setReturnDateTime(e.target.value)}
                      className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-xs sm:text-sm tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                </div>

                {dateInvalid && (
                  <p role="alert" className="text-xs font-semibold text-light-error">
                    Return date &amp; time must be later than pickup date &amp; time.
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Package plan</span>
                    <select
                      value={packageOption}
                      onChange={(e) => setPackageOption(e.target.value as PackageOption)}
                      className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-2.5 py-2 text-xs sm:text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    >
                      {PACKAGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-light-on-surface">Fuel option</span>
                    <select
                      value={fuelOption}
                      onChange={(e) => setFuelOption(e.target.value)}
                      className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-2.5 py-2 text-xs sm:text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    >
                      <option value="Without Fuel">Without Fuel</option>
                      <option value="With Fuel (Full Tank)">With Fuel (+₹600)</option>
                    </select>
                  </label>
                </div>
              </section>

              {/* Step B: Customer Details & KYC */}
              <section className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold w-6 h-6 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                    B
                  </span>
                  <h2 className="font-headline font-semibold text-lg md:text-xl text-light-on-surface">
                    Customer Details &amp; KYC
                  </h2>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">
                    Full name (as on Driving License)
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rohan Kulkarni"
                    className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">Mobile number</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setOtpVerified(false);
                      }}
                      placeholder="+91 98204 00000"
                      className="flex-1 min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpVerified}
                      className={`min-h-[42px] px-3.5 py-2 rounded-sm text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                        otpVerified
                          ? 'bg-light-surface-container-low text-success border-light-outline-variant'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                      }`}
                    >
                      {otpVerified ? 'Verified' : 'Verify OTP'}
                    </button>
                  </div>

                  {otpRequested && !otpVerified && (
                    <div className="flex items-center gap-2 pt-1 animate-modal-fade">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 4-digit OTP"
                        className="flex-1 min-h-[38px] bg-light-surface border border-light-outline-variant rounded-sm px-3 text-xs font-mono tabular-nums focus:border-light-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        className="min-h-[38px] px-3.5 rounded-sm bg-light-secondary text-light-on-secondary text-xs font-semibold cursor-pointer"
                      >
                        Confirm OTP
                      </button>
                    </div>
                  )}
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-light-on-surface">Email address</span>
                  <input
                    type="email"
                    inputMode="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rohan@example.com"
                    className="w-full min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 text-sm placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={ageConfirmed}
                    onChange={(e) => setAgeConfirmed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded-sm border-light-outline accent-light-primary focus:ring-light-primary shrink-0"
                  />
                  <span className="text-sm text-light-on-surface leading-snug">
                    I confirm I am 21+ years old with a valid Driving License
                  </span>
                </label>

                {/* KYC Upload Tiles */}
                <div className="bg-light-surface-container-low rounded-sm p-3.5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-light-on-surface">KYC Upload (Optional now)</span>
                    <span className="font-semibold text-light-on-surface-variant">Mandatory at pickup</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="bg-light-surface border border-dashed border-light-outline rounded-sm p-3 flex flex-col items-center text-center gap-1 cursor-pointer hover:border-light-primary transition-colors">
                      {dlFileName ? (
                        <BadgeCheck className="w-5 h-5 text-success" aria-hidden="true" />
                      ) : (
                        <FileUp className="w-5 h-5 text-light-primary" aria-hidden="true" />
                      )}
                      <span className="text-xs font-semibold text-light-on-surface">Driving License</span>
                      <span className="text-[11px] font-semibold text-light-on-surface-variant truncate max-w-full">
                        {dlFileName || 'Front & Back'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleFileChange('dl')}
                        className="sr-only"
                      />
                    </label>

                    <label className="bg-light-surface border border-dashed border-light-outline rounded-sm p-3 flex flex-col items-center text-center gap-1 cursor-pointer hover:border-light-primary transition-colors">
                      {idFileName ? (
                        <BadgeCheck className="w-5 h-5 text-success" aria-hidden="true" />
                      ) : (
                        <CreditCard className="w-5 h-5 text-light-primary" aria-hidden="true" />
                      )}
                      <span className="text-xs font-semibold text-light-on-surface">Aadhaar / Passport</span>
                      <span className="text-[11px] font-semibold text-light-on-surface-variant truncate max-w-full">
                        {idFileName || 'ID Proof'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleFileChange('id')}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  {(dlFileName || idFileName) && (
                    <div className="flex flex-wrap gap-3 pt-0.5 text-[11px] font-semibold">
                      {dlFileName && (
                        <button
                          type="button"
                          onClick={() => setDlFileName('')}
                          className="inline-flex items-center gap-1 text-light-error hover:underline cursor-pointer"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                          Remove DL
                        </button>
                      )}
                      {idFileName && (
                        <button
                          type="button"
                          onClick={() => setIdFileName('')}
                          className="inline-flex items-center gap-1 text-light-error hover:underline cursor-pointer"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                          Remove ID
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Right Column: Step C Add-ons & Fare Summary (sticky on desktop) */}
            <div className="lg:col-span-5 lg:sticky lg:top-20">
              <section className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold w-6 h-6 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                    C
                  </span>
                  <h2 className="font-headline font-semibold text-lg md:text-xl text-light-on-surface">
                    Add-ons &amp; Fare Summary
                  </h2>
                </div>

                {/* Add-ons Checkboxes */}
                <div className="flex flex-col gap-2">
                  {CHECKOUT_ADDONS.map((addon) => {
                    const checked = selectedAddOns.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="flex items-center justify-between gap-2 py-1.5 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddOn(addon.id)}
                            className="w-4 h-4 rounded-sm border-light-outline accent-light-primary focus:ring-light-primary shrink-0"
                          />
                          <span className="text-sm text-light-on-surface truncate">{addon.label}</span>
                        </span>
                        <span className="text-xs font-semibold text-light-on-surface tabular-nums whitespace-nowrap shrink-0">
                          +{formatINR(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {/* Promo Code */}
                <div className="flex flex-col gap-1.5 pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (try DORA10)"
                      className="flex-1 min-h-[42px] bg-light-surface text-light-on-surface border border-light-outline-variant rounded-sm px-3 py-2 font-mono text-xs sm:text-sm uppercase placeholder:normal-case placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="min-h-[42px] bg-light-secondary text-light-on-secondary px-4 py-2 rounded-sm text-sm font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {promoMessage && (
                    <p
                      className={`text-xs font-semibold ${
                        promoMessage.tone === 'success' ? 'text-success' : 'text-light-error'
                      }`}
                    >
                      {promoMessage.text}
                    </p>
                  )}
                </div>

                {/* Live Fare Breakdown */}
                <div className="border-t border-light-outline-variant pt-3.5 flex flex-col gap-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-light-on-surface-variant">
                      Base Rental Fare ({days} {days === 1 ? 'day' : 'days'})
                    </span>
                    <span className="text-light-on-surface tabular-nums">{formatINR(baseFare)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-light-on-surface-variant">Add-ons &amp; Delivery Fee</span>
                    <span className="text-light-on-surface tabular-nums">
                      {formatINR(totalAddOnsAndDelivery)}
                    </span>
                  </div>
                  {fuelSurcharge > 0 && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-light-on-surface-variant">Full Tank Fuel Option</span>
                      <span className="text-light-on-surface tabular-nums">
                        {formatINR(fuelSurcharge)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-light-on-surface-variant">Refundable Security Deposit</span>
                    <span className="text-light-on-surface tabular-nums">
                      {formatINR(car.securityDeposit)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-light-on-surface-variant">GST (18%)</span>
                    <span className="text-light-on-surface tabular-nums">{formatINR(gstAmount)}</span>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="flex items-center justify-between gap-2 text-success font-semibold">
                      <span>Promo Discount (DORA10)</span>
                      <span className="tabular-nums">-{formatINR(promoDiscount)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant mt-1">
                    <span className="font-title font-semibold text-base text-light-on-surface">
                      Total Payable Now
                    </span>
                    <span className="font-headline font-bold text-xl text-light-primary tabular-nums">
                      {formatINR(fullTotal)}
                    </span>
                  </div>
                </div>

                {/* Payment Mode */}
                <div className="flex flex-col gap-1.5 pt-1">
                  <span className="text-xs font-semibold text-light-on-surface">Payment mode</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label
                      className={`border rounded-sm p-2.5 flex items-center gap-2 cursor-pointer transition-colors ${
                        paymentMode === 'full'
                          ? 'border-light-primary bg-light-primary-container text-light-on-primary-container'
                          : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymode"
                        value="full"
                        checked={paymentMode === 'full'}
                        onChange={() => setPaymentMode('full')}
                        className="accent-light-primary"
                      />
                      <span className="text-xs font-semibold whitespace-nowrap">Pay Full Now</span>
                    </label>
                    <label
                      className={`border rounded-sm p-2.5 flex items-center gap-2 cursor-pointer transition-colors ${
                        paymentMode === 'token'
                          ? 'border-light-primary bg-light-primary-container text-light-on-primary-container'
                          : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymode"
                        value="token"
                        checked={paymentMode === 'token'}
                        onChange={() => setPaymentMode('token')}
                        className="accent-light-primary"
                      />
                      <span className="text-xs font-semibold whitespace-nowrap">Pay Token (₹500)</span>
                    </label>
                  </div>
                </div>

                {/* Terms Agreement */}
                <label className="inline-flex items-start gap-2.5 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded-sm border-light-outline accent-light-primary focus:ring-light-primary shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-light-on-surface-variant leading-snug">
                    I agree to the{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenFaq();
                      }}
                      className="text-light-on-surface font-semibold underline underline-offset-2 hover:text-light-primary cursor-pointer"
                    >
                      Rental Agreement, Fuel Policy &amp; Cancellation Terms
                    </button>
                    .
                  </span>
                </label>

                {formError && (
                  <p role="alert" className="text-xs font-semibold text-light-error bg-light-error-container/50 rounded-sm px-3 py-2">
                    {formError}
                  </p>
                )}

                {/* Desktop Submit Button */}
                <button
                  type="submit"
                  className="hidden lg:inline-flex w-full min-h-[48px] items-center justify-center bg-light-primary text-light-on-primary px-6 py-3 rounded-md text-sm font-semibold transition-colors hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 cursor-pointer"
                >
                  Confirm &amp; Pay {formatINR(payableNow)}
                </button>
              </section>
            </div>

            {/* Mobile Sticky Checkout Bottom Bar */}
            <div className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-light-surface border-t border-light-outline-variant px-4 py-3 flex items-center justify-between gap-4 shadow-md">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-light-on-surface-variant">Payable now</span>
                <span className="font-headline font-bold text-xl text-light-on-surface tabular-nums leading-tight">
                  {formatINR(payableNow)}
                </span>
              </div>
              <button
                type="submit"
                className="flex-1 min-h-[46px] inline-flex items-center justify-center bg-light-primary text-light-on-primary px-6 py-3 rounded-md text-sm font-semibold transition-colors hover:bg-light-on-primary-container cursor-pointer"
              >
                Confirm &amp; Pay
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
