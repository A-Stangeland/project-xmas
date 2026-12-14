export const TZ = 'Europe/Oslo';

/** Dagens dato i Norge som 'ÅÅÅÅ-MM-DD'. `?dato=2026-12-24` i URL-en overstyrer (for testing). */
export function todayIso(): string {
  if (typeof window !== 'undefined') {
    const override = new URLSearchParams(window.location.search).get('dato');
    if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return override;
  }
  return new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(new Date());
}

/** Antall hele dager fra a til b (begge 'ÅÅÅÅ-MM-DD'). */
export function daysBetween(a: string, b: string): number {
  const toUtc = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

const DAYS = ['søn.', 'man.', 'tir.', 'ons.', 'tor.', 'fre.', 'lør.'];

/** '2026-12-24' → 'tor. 24.12.' */
export function shortDate(iso: string): string {
  const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()}.${d.getUTCMonth() + 1}.`;
}
