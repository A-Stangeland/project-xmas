import { useEffect, useState } from 'preact/hooks';
import { daysBetween, shortDate, todayIso } from '../lib/dates';
import { inline } from '../lib/inline';
import type { Day } from '../lib/days';

interface Props {
  avreise: string;
  hjemreise: string;
  planleggingsfrist: string;
  days: Day[];
}

const base = () => import.meta.env.BASE_URL.replace(/\/$/, '');
const plural = (n: number, en: string, flere: string) => `${n} ${n === 1 ? en : flere}`;

export default function TodayView({ avreise, hjemreise, planleggingsfrist, days }: Props) {
  const [today, setToday] = useState(todayIso());
  // Oppdater ved midnatt / når appen åpnes igjen.
  useEffect(() => {
    const on = () => setToday(todayIso());
    document.addEventListener('visibilitychange', on);
    const t = setInterval(on, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', on);
      clearInterval(t);
    };
  }, []);

  if (today < avreise) {
    const n = daysBetween(today, avreise);
    const frist = daysBetween(today, planleggingsfrist);
    return (
      <div class="today countdown">
        <div class="countdown-num" aria-hidden="true">
          {n}
        </div>
        <div>
          <p class="countdown-label">{n === 1 ? 'dag til vi drar! 🎉' : 'dager til vi drar'}</p>
          <p class="muted" style="margin:.2rem 0 0">
            Avreise {shortDate(avreise)} · hjem {shortDate(hjemreise)}
          </p>
          {frist >= 0 && (
            <p class="countdown-deadline">
              {frist === 0
                ? 'I dag spikrer vi planen. Har du ønsker eller innspill, si fra i dag!'
                : `Har du ønsker eller innspill? Si fra innen ${shortDate(planleggingsfrist)} (om ${plural(frist, 'dag', 'dager')}), så rekker vi å ordne alt før vi drar.`}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (today > hjemreise) {
    return (
      <div class="today">
        <h2 style="margin:0">Takk for i år! 🎄</h2>
        <p class="muted">Håper alle kom trygt hjem. God jul og godt nytt år!</p>
      </div>
    );
  }

  const day = days.find((d) => d.dato === today);
  const next = days.find((d) => d.dato > today);
  if (!day) return null;
  return (
    <div class="today">
      <p class="eyebrow-dark">I dag · {shortDate(day.dato)}</p>
      <h2 style="margin:.1rem 0 .8rem">{day.navn}</h2>
      <div class="grid two">
        <div>
          <h3 class="today-sub">📅 Program</h3>
          <ul class="timeline">
            {day.hendelser.map((h) => (
              <li>
                <span class="time" dangerouslySetInnerHTML={{ __html: inline(h.tid) }} />
                <span>
                  <span class="what" dangerouslySetInnerHTML={{ __html: inline(h.hva) }} />
                  <br />
                  <span class="meta" dangerouslySetInnerHTML={{ __html: inline([h.hvor, h.hvem].filter(Boolean).join(' · ')) }} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 class="today-sub">🍽️ Mat</h3>
          <ul class="timeline">
            {day.maltider.map((m) => (
              <li>
                <span class="time">{m.maltid}</span>
                <span>
                  <span class="what" dangerouslySetInnerHTML={{ __html: inline(m.hva) }} />
                  <br />
                  <span class="meta" dangerouslySetInnerHTML={{ __html: inline(`${m.hvor} · ${m.ansvarlig}`) }} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {next && (
        <p class="muted small" style="margin:.8rem 0 0">
          I morgen: <strong>{next.navn}</strong> · <a href={`${base()}/program/#${next.dato}`}>Se programmet</a>
        </p>
      )}
    </div>
  );
}
