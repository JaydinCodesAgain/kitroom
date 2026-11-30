export const FREE_SHIPPING_THRESHOLD = 2000;
export const PERSONALISATION_FEE = 250;

/**
 * Formats South African Rand like "R1 299"
 */
export function formatZAR(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return rounded < 0 ? `-R${formatted}` : `R${formatted}`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function generateOrderNumber(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `KL-26-${rand}`;
}

export const SOUTH_AFRICAN_PROVINCES = [
  'Gauteng',
  'Western Cape',
  'KwaZulu-Natal',
  'Eastern Cape',
  'Free State',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape',
] as const;

export const PROMO_CODES: Record<
  string,
  { code: string; label: string; type: 'percent' | 'fixed' | 'shipping'; value: number }
> = {
  KITLOCKER10: { code: 'KITLOCKER10', label: '10% Matchday Discount', type: 'percent', value: 10 },
  WELCOME150: { code: 'WELCOME150', label: 'R150 Squad Welcome', type: 'fixed', value: 150 },
  FREESHIP: { code: 'FREESHIP', label: 'Complimentary Delivery', type: 'shipping', value: 0 },
};
