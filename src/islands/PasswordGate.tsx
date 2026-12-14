import { useEffect, useState } from 'preact/hooks';
import { FAMILY_EMAIL, isConfigured, supabase } from '../lib/supabase';

const lock = () => document.documentElement.setAttribute('data-locked', '');
const unlock = () => document.documentElement.removeAttribute('data-locked');

/**
 * Familiepassord. Logger inn på den felles familiekontoen i Supabase.
 * Selve gjøremålsdataene er beskyttet av databasen (RLS); innholdet ellers er offentlig i repoet.
 */
export default function PasswordGate() {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return unlock();
    sb.auth.getSession().then(({ data }) => (data.session ? unlock() : lock()));
    const { data } = sb.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) lock();
      else unlock();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isConfigured) return null;

  async function submit(e: Event) {
    e.preventDefault();
    const sb = supabase();
    if (!sb || !password) return;
    setBusy(true);
    setError(null);
    const { error } = await sb.auth.signInWithPassword({ email: FAMILY_EMAIL!, password: password.trim() });
    setBusy(false);
    if (error) {
      setError(
        error.status === 400
          ? 'Det var ikke riktig passord. Sjekk familiechatten og prøv igjen.'
          : 'Fikk ikke kontakt. Sjekk nettet og prøv igjen.',
      );
    } else {
      setPassword('');
      unlock();
    }
  }

  return (
    <div class="gate">
      <div class="gate-card">
        <div style="font-size:2.6rem" aria-hidden="true">🎄</div>
        <h1>Juleplan 2026</h1>
        <p class="muted" style="margin:0">Skriv inn familiepassordet. Du finner det i familiechatten.</p>
        <form onSubmit={submit}>
          <label for="family-password" class="sr-only">
            Familiepassord
          </label>
          <input
            id="family-password"
            type="password"
            autocomplete="current-password"
            placeholder="Familiepassord"
            value={password}
            onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
            required
          />
          {error && (
            <p class="error" role="alert">
              {error}
            </p>
          )}
          <button class="btn" type="submit" disabled={busy}>
            {busy ? 'Logger inn …' : 'Slipp meg inn'}
          </button>
        </form>
        <p class="muted small" style="margin:1rem 0 0">Du trenger bare gjøre dette én gang på hver telefon.</p>
      </div>
    </div>
  );
}
