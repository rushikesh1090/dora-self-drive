export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getDefaultDateRange(): { pickup: string; returnDate: string } {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(9, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  end.setHours(9, 0, 0, 0);

  return {
    pickup: toLocalDateTimeInputValue(start),
    returnDate: toLocalDateTimeInputValue(end),
  };
}

export function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const min = pad(date.getMinutes());
  return `${y}-${m}-${d}T${h}:${min}`;
}

export function formatDisplayDateTime(value: string): string {
  if (!value) return 'Select date';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  const day = parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
  const time = parsed.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${day}, ${time.toUpperCase()}`;
}

export function calculateTripDays(pickupStr: string, returnStr: string): number {
  const start = new Date(pickupStr);
  const end = new Date(returnStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  if (diffHours <= 0) return 1;
  return Math.max(1, Math.ceil(diffHours / 24));
}

export function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `DORA-MUM-${suffix}`;
}

export function generateEnquiryReference(): string {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `ENQ-${num}`;
}
