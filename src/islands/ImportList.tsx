import { useMemo, useRef, useState } from 'preact/hooks';
import type { Todo } from '../lib/supabase';
import { ACCEPT, ImportError, looksLikeHeader, MAX_ROWS, normalizeTitle, readItemNames } from '../lib/importList';

interface Row {
  title: string;
  checked: boolean;
  exists: boolean;
}

interface Props {
  /** Punktene som allerede ligger i listen (for å finne duplikater). */
  existing: Todo[];
  dl: string;
  catDl: string;
  onImport: (titles: string[], fields: { category: string | null; assignee: string | null }) => Promise<boolean>;
}

/** «Importer fra Excel»: les første kolonne fra en fil, vis forhåndsvisning, legg til de valgte. */
export default function ImportList({ existing, dl, catDl, onImport }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [fileName, setFileName] = useState('');
  const [truncated, setTruncated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState('');
  const [assignee, setAssignee] = useState('');

  const openTitles = useMemo(
    () => new Set(existing.filter((t) => !t.done).map((t) => normalizeTitle(t.title))),
    [existing],
  );

  function reset() {
    setRows(null);
    setFileName('');
    setTruncated(false);
    setError(null);
    setCategory('');
    setAssignee('');
    if (fileRef.current) fileRef.current.value = '';
  }

  async function onFile(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const { names, truncated } = await readItemNames(file);
      const seen = new Set<string>();
      const parsed: Row[] = [];
      names.forEach((title, i) => {
        const key = normalizeTitle(title);
        if (seen.has(key)) return; // samme vare to ganger i filen
        seen.add(key);
        const exists = openTitles.has(key);
        const header = i === 0 && looksLikeHeader(title);
        parsed.push({ title, checked: !exists && !header, exists });
      });
      setRows(parsed);
      setFileName(file.name);
      setTruncated(truncated);
    } catch (err) {
      setRows(null);
      setError(err instanceof ImportError ? err.message : 'Klarte ikke å lese filen. Prøv igjen.');
      if (fileRef.current) fileRef.current.value = '';
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: Event) {
    e.preventDefault();
    if (!rows) return;
    const titles = rows.filter((r) => r.checked).map((r) => r.title);
    if (!titles.length) return;
    setBusy(true);
    const ok = await onImport(titles, {
      category: category.trim() || null,
      assignee: assignee.trim() || null,
    });
    setBusy(false);
    if (ok) reset();
  }

  const toggle = (i: number) =>
    setRows((r) => r && r.map((row, j) => (j === i ? { ...row, checked: !row.checked } : row)));
  const setAll = (checked: boolean) => setRows((r) => r && r.map((row) => ({ ...row, checked })));
  const v = (set: (s: string) => void) => (e: Event) => set((e.target as HTMLInputElement).value);
  const count = rows?.filter((r) => r.checked).length ?? 0;

  return (
    <div class="todo-import">
      <input
        ref={fileRef}
        type="file"
        accept={ACCEPT}
        class="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={onFile}
      />
      {!rows && (
        <button type="button" class="link-btn" disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? 'Leser filen …' : '📄 Importer fra Excel'}
        </button>
      )}
      {error && (
        <p class="todo-flash" role="alert">
          {error}
        </p>
      )}

      {rows && (
        <form class="todo-form todo-import-preview" onSubmit={submit}>
          <p class="small" style="margin:0">
            <strong>{fileName}</strong>: {rows.length} {rows.length === 1 ? 'vare' : 'varer'} funnet. Fjern haken
            på det du ikke vil ha med.
          </p>
          {truncated && <p class="muted small" style="margin:0">Bare de første {MAX_ROWS} radene er tatt med.</p>}
          <div class="todo-import-tools">
            <button type="button" class="link-btn" onClick={() => setAll(true)}>
              Velg alle
            </button>
            <button type="button" class="link-btn" onClick={() => setAll(false)}>
              Velg ingen
            </button>
          </div>
          <ul class="todo-import-list">
            {rows.map((r, i) => (
              <li key={r.title} class={r.checked ? '' : 'off'}>
                <label>
                  <input type="checkbox" checked={r.checked} onChange={() => toggle(i)} />
                  <span>{r.title}</span>
                  {r.exists && <span class="chip">finnes allerede</span>}
                </label>
              </li>
            ))}
          </ul>
          <div class="todo-form-grid">
            <label>
              <span>Gruppe for alle</span>
              <input type="text" list={catDl} value={category} onInput={v(setCategory)} placeholder="Valgfritt" />
            </label>
            <label>
              <span>Hvem kjøper</span>
              <input type="text" list={dl} value={assignee} onInput={v(setAssignee)} placeholder="Valgfritt" />
            </label>
          </div>
          <div class="todo-form-actions">
            <button class="btn" type="submit" disabled={busy || !count}>
              {busy ? 'Legger til …' : `Legg til ${count} ${count === 1 ? 'vare' : 'varer'}`}
            </button>
            <button class="btn ghost" type="button" onClick={reset} disabled={busy}>
              Avbryt
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
