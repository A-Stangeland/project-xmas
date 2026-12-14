export type Status = 'ikke-startet' | 'pagar' | 'ferdig' | 'blokkert';

export const STATUS: Record<Status, { label: string; ikon: string }> = {
  'ikke-startet': { label: 'Ikke startet', ikon: '⬜' },
  pagar: { label: 'Pågår', ikon: '🟡' },
  ferdig: { label: 'Ferdig', ikon: '✅' },
  blokkert: { label: 'Blokkert', ikon: '🔴' },
};
