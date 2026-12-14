import { useMe } from '../lib/me';
import type { Person } from '../lib/people';

interface Props {
  people: Person[];
  /** chip: liten knapp i toppen. picker: stor velger (Min side, forsiden). */
  variant: 'chip' | 'picker';
  base?: string;
}

const base = () => import.meta.env.BASE_URL.replace(/\/$/, '');

export default function WhoAmI({ people, variant }: Props) {
  const [me, setMe] = useMe();
  const person = people.find((p) => p.id === me);

  if (variant === 'chip') {
    return (
      <a class="who-chip" href={`${base()}/min-side/`} title={person ? 'Min side' : 'Hvem er du?'}>
        <span aria-hidden="true">{person ? '⭐' : '👤'}</span>
        <span class="who-chip-label">{person ? `Hei, ${person.navn}` : 'Hvem er du?'}</span>
      </a>
    );
  }

  const families = [...new Set(people.map((p) => p.familie))];
  return (
    <div class="who-picker">
      {families.map((f) => (
        <div key={f}>
          <p class="who-family">{f}</p>
          <div class="who-grid">
            {people
              .filter((p) => p.familie === f)
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  class={`who-btn${p.id === me ? ' selected' : ''}`}
                  aria-pressed={p.id === me}
                  onClick={() => setMe(p.id === me ? null : p.id)}
                >
                  {p.navn}
                </button>
              ))}
          </div>
        </div>
      ))}
      <p class="muted small" style="margin:.8rem 0 0">
        Valget lagres bare på denne enheten. Trykk på navnet igjen for å fjerne det.
      </p>
    </div>
  );
}
