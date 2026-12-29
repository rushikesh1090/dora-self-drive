export type KmPlan = 'unlimited' | '300km';

export type CarCategory = 'Hatchback' | 'SUV' | 'MUV' | 'Compact SUV' | 'Sedan';

export type TransmissionType = 'Manual' | 'Automatic';

export type FuelType = 'Petrol' | 'Diesel' | 'Electric';

export type AppPage = 'home' | 'fleet' | 'booking' | 'enquiry' | 'thank-you';

export interface Car {
  id: string;
  name: string;
  brand: string;
  category: CarCategory;
  transmission: TransmissionType;
  fuel: FuelType;
  seats: number;
  luggage: string;
  year: number;
  highlightLabel: string;
  highlightTone: 'success' | 'primary' | 'neutral' | 'tertiary';
  priceUnlimitedPerDay: number;
  price300KmPerDay: number;
  weeklyPriceUnlimited: number;
  securityDeposit: number;
  rating: number;
  tripsCount: number;
  imageUrl: string;
  imageAlt: string;
  availableUnits: number;
  featured: boolean;
  mileageNote: string;
  features: string[];
  availableHubs: string[];
}

export interface Hub {
  id: string;
  name: string;
  shortLabel: string;
  selectValue: string;
  address: string;
  hours: string;
  handoverTime: string;
  availableCars: number;
  isDoorstep?: boolean;
}

export interface AddOn {
  id: string;
  label: string;
  description: string;
  price: number;
  perDay: boolean;
}

export interface SearchParams {
  pickupLocation: string;
  sameDropoff: boolean;
  dropoffLocation: string;
  pickupDateTime: string;
  returnDateTime: string;
  kmPlan: KmPlan;
}

export interface BookingRecord {
  id: string;
  createdAt: string;
  status: 'Confirmed' | 'Cancelled';
  carId: string;
  carName: string;
  carImageUrl: string;
  carSpecs: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDateTime: string;
  returnDateTime: string;
  days: number;
  kmPlan: KmPlan;
  packageLabel?: string;
  fuelOption?: string;
  addOnLabels: string[];
  baseAmount: number;
  addOnAmount: number;
  deliveryFee: number;
  gstAmount: number;
  promoCode?: string;
  promoDiscount?: number;
  paymentMode?: 'full' | 'token';
  payableNow?: number;
  totalRentalPayable: number;
  securityDeposit: number;
  kycFiles?: string[];
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  licenseNumber: string;
  deliveryAddress?: string;
}

export interface QuoteEnquiry {
  id: string;
  createdAt: string;
  tripType: string;
  preferredCar: string;
  carCategory?: string;
  pickupArea?: string;
  startDate: string;
  endDate?: string;
  duration: string;
  name: string;
  phone: string;
  email?: string;
  notes: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  hub: string;
  carName: string;
  date: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
