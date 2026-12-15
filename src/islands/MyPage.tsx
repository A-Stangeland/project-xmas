import { useMe } from '../lib/me';
import { assigneeMatches, type Person } from '../lib/people';
import { inline } from '../lib/inline';
import { shortDate } from '../lib/dates';
import type { Day } from '../lib/days';
import WhoAmI from './WhoAmI';
import TodoList from './TodoList';

interface Travel {
  navn: string;
  personer: string;
  fra: string;
  avreise: string;
  ankomst: string;
  transport: string;
  til: string;
  kontakt: string;
  hjemreise: string;
  hjemreiseTransport: string;
}
interface Cabin {
  id: string;
  navn: string;
  kortnavn: string;
  rom: { navn: string; seng: string }[];
}

interface Props {
  people: Person[];
  travel: Travel[];
  cabins: Cabin[];
  days: Day[];
}

const base = () => import.meta.env.BASE_URL.replace(/\/$/, '');
const html = (s: string) => ({ __html: inline(s) });

export default function MyPage({ people, travel, cabins, days }: Props) {
  const [me, setMe] = useMe();
  const person = people.find((p) => p.id === me);

  if (!person) {
    return (
      <div class="card">
        <h2>Hvem er du?</h2>
        <p>Velg navnet ditt, så viser vi hvor du sover, hvordan du reiser og hva som er ditt ansvar.</p>
        <WhoAmI people={people} variant="picker" />
      </div>
    );
  }

  const cabin = cabins.find((c) => c.navn === person.hytte);
  const room = cabin?.rom.find((r) => r.navn === person.rom);
  const roommates = people.filter((p) => p.rom === person.rom && p.id !== person.id);
  const trip = travel.find((t) => t.navn === person.reisefolge);
  const strict = { includeAlle: false };

  const norm = (t: string) => t.toLocaleLowerCase('nb').trim();
  const ansvar = days.flatMap((d) => {
    const mat = [...d.maltider.map((m) => norm(m.hva)), ...d.retter.map((r) => norm(r.rett))];
    // Samme ting står ofte både i programmet og i måltidsplanen: vis den bare én gang.
    const iMat = (hva: string) => mat.some((m) => m.includes(norm(hva)) || norm(hva).includes(m));
    return [
    ...d.maltider
      .filter((m) => assigneeMatches(m.ansvarlig, person, strict))
      .map((m) => ({ dato: d.dato, hva: `${m.maltid}: ${m.hva}`, detalj: m.ansvarlig })),
    ...d.retter
      .filter((r) => assigneeMatches(r.ansvarlig, person, strict))
      .map((r) => ({ dato: d.dato, hva: r.rett, detalj: r.ansvarlig })),
    ...d.hendelser
      .filter((h) => assigneeMatches(h.hvem, person, strict) && !iMat(h.hva))
      .map((h) => ({ dato: d.dato, hva: h.hva, detalj: h.hvem })),
    ];
  });

  return (
    <div class="my-page">
      <div class="my-hello">
        <h2 style="margin:0">Hei, {person.navn}! 👋</h2>
        <button type="button" class="btn ghost" onClick={() => setMe(null)}>
          Bytt person
        </button>
      </div>

      <div class="grid three" style="margin-top:1rem">
        <div class="card">
          <h3>🛏️ Du sover</h3>
          <p style="margin:0">
            <strong>{person.hytte}</strong> ({cabin?.kortnavn})
            <br />
            {roommates.length > 0 ? <>Du deler rom med {roommates.map((p) => p.navn).join(' og ')}</> : <>Eget rom</>}
          </p>
          {room && <p class="muted small" dangerouslySetInnerHTML={html(`Seng: ${room.seng}`)} />}
          <a class="small" href={`${base()}/hytter/`}>
            Mer om hyttene →
          </a>
        </div>
        <div class="card">
          <h3>🚗 Reise</h3>
          {trip ? (
            <>
              <p style="margin:0">
                Du reiser med <strong>{trip.navn}</strong>.
              </p>
              <ul class="plain small">
                <li dangerouslySetInnerHTML={html(`Avreise: ${trip.avreise}, fra ${trip.fra}`)} />
                <li dangerouslySetInnerHTML={html(`Ankomst: ${trip.ankomst}`)} />
                <li dangerouslySetInnerHTML={html(`Transport: ${trip.transport}`)} />
                <li dangerouslySetInnerHTML={html(`Hjem: ${trip.hjemreise} (${trip.hjemreiseTransport})`)} />
              </ul>
            </>
          ) : (
            <p class="muted">Ikke registrert ennå.</p>
          )}
          <a class="small" href={`${base()}/reise/`}>
            Hele reiseplanen →
          </a>
        </div>
        <div class="card">
          <h3>🍽️ Ditt ansvar i planen</h3>
          {ansvar.length ? (
            <ul class="plain small">
              {ansvar.map((a) => (
                <li>
                  <strong>{shortDate(a.dato)}</strong> <span dangerouslySetInnerHTML={html(a.hva)} />
                </li>
              ))}
            </ul>
          ) : (
            <p class="muted small">Ingenting i program eller måltidsplan står på deg. Kos deg! 🎅</p>
          )}
        </div>
      </div>

      <h2>Dine gjøremål</h2>
      <p class="muted small" style="margin-top:-.4rem">
        Det som står på deg, familien din eller «alle». Kryss av når det er gjort.
      </p>
      <TodoList
        lists={['oppgaver', 'handle', 'felles', 'opphold']}
        people={people}
        onlyMine
        allowAdd={false}
        emptyText="Ingenting på deg eller familien din her."
      />
    </div>
  );
}
