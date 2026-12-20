import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { isConfigured, LISTS, supabase, type Todo, type TodoList as ListKey } from '../lib/supabase';
import { assigneeMatches, assigneeSuggestions, type Person } from '../lib/people';
import { useMe } from '../lib/me';
import { shortDate } from '../lib/dates';
import ImportList from './ImportList';

interface Props {
  /** Hvilke lister som vises, i denne rekkefølgen. */
  lists: ListKey[];
  people: Person[];
  /** Vis bare det som gjelder «meg» (Hvem er du?). */
  onlyMine?: boolean;
  /** Skjul ferdige punkter helt. */
  hideDone?: boolean;
  /** Bare punkter med frist på eller før denne datoen (eller uten frist). */
  dueOnOrBefore?: string;
  allowAdd?: boolean;
  showFilters?: boolean;
  /** Vis overskrift for hver liste. */
  showListHeadings?: boolean;
  emptyText?: string;
  /** Maks antall punkter (forsiden). */
  limit?: number;
}

type Filter = 'alle' | 'mine' | 'apne';

const byOrder = (a: Todo, b: Todo) =>
  Number(a.done) - Number(b.done) || a.sort - b.sort || a.created_at.localeCompare(b.created_at);

export default function TodoList({
  lists,
  people,
  onlyMine = false,
  hideDone = false,
  dueOnOrBefore,
  allowAdd = true,
  showFilters = false,
  showListHeadings = true,
  emptyText = 'Ingenting her ennå.',
  limit,
}: Props) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [state, setState] = useState<'laster' | 'klar' | 'feil' | 'utlogget'>('laster');
  const [message, setMessage] = useState<{ text: string; ok?: boolean } | null>(null);
  const [filter, setFilter] = useState<Filter>(onlyMine ? 'mine' : 'alle');
  const [editing, setEditing] = useState<string | null>(null);
  const [me] = useMe();
  const person = people.find((p) => p.id === me) ?? null;
  const listsKey = lists.join(',');

  // Last inn og abonner på endringer (sanntid).
  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    let channel: ReturnType<typeof sb.channel> | null = null;
    let cancelled = false;

    async function load() {
      const { data, error } = await sb!.from('todos').select('*').in('list', lists);
      if (cancelled) return;
      if (error) {
        setState('feil');
        return;
      }
      setTodos((data ?? []) as Todo[]);
      setState('klar');
    }

    function subscribe() {
      if (channel) sb!.removeChannel(channel);
      channel = sb!
        .channel(`todos-${listsKey}-${Math.random().toString(36).slice(2, 8)}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'todos' }, (payload) => {
          if (payload.eventType === 'DELETE') {
            const id = (payload.old as Partial<Todo>).id;
            setTodos((t) => t.filter((x) => x.id !== id));
            return;
          }
          const row = payload.new as Todo;
          setTodos((t) => {
            const rest = t.filter((x) => x.id !== row.id);
            return lists.includes(row.list) ? [...rest, row] : rest;
          });
        })
        .subscribe((status) => {
          // Hent alt på nytt etter at forbindelsen er gjenopprettet, så vi ikke går glipp av noe.
          if (status === 'SUBSCRIBED') load();
        });
    }

    // Hent listen med en gang; sanntid er en bonus (virker ikke på alle nett).
    const start = () => {
      load();
      subscribe();
    };
    sb.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      if (data.session) start();
      else setState('utlogget');
    });
    const { data: auth } = sb.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) start();
      if (event === 'SIGNED_OUT') {
        setTodos([]);
        setState('utlogget');
      }
    });
    // Mobil: hent på nytt når appen kommer tilbake i forgrunnen.
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      cancelled = true;
      auth.subscription.unsubscribe();
      document.removeEventListener('visibilitychange', onVisible);
      if (channel) sb.removeChannel(channel);
    };
  }, [listsKey]);

  function flash(text: string, ok = false) {
    setMessage({ text, ok });
    setTimeout(() => setMessage(null), 4000);
  }

  async function update(id: string, patch: Partial<Todo>) {
    const sb = supabase();
    if (!sb) return;
    const before = todos;
    setTodos((t) => t.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    const { error } = await sb.from('todos').update(patch).eq('id', id);
    if (error) {
      setTodos(before);
      flash('Klarte ikke å lagre. Prøv igjen.');
    }
  }

  async function remove(id: string) {
    const sb = supabase();
    if (!sb) return;
    const before = todos;
    setTodos((t) => t.filter((x) => x.id !== id));
    const { error } = await sb.from('todos').delete().eq('id', id);
    if (error) {
      setTodos(before);
      flash('Klarte ikke å slette. Prøv igjen.');
    }
  }

  async function add(fields: Partial<Todo>) {
    const sb = supabase();
    if (!sb) return false;
    const list = fields.list ?? lists[0];
    const maxSort = Math.max(0, ...todos.filter((t) => t.list === list).map((t) => t.sort));
    const { data, error } = await sb
      .from('todos')
      .insert({ ...fields, list, sort: maxSort + 10, created_by: person?.navn ?? null })
      .select()
      .single();
    if (error || !data) {
      flash('Klarte ikke å legge til. Prøv igjen.');
      return false;
    }
    setTodos((t) => [...t.filter((x) => x.id !== data.id), data as Todo]);
    return true;
  }

  /** Legg til mange punkter på én gang (import fra fil). */
  async function addMany(
    list: ListKey,
    titles: string[],
    fields: { category: string | null; assignee: string | null },
  ) {
    const sb = supabase();
    if (!sb || !titles.length) return false;
    const maxSort = Math.max(0, ...todos.filter((t) => t.list === list).map((t) => t.sort));
    const rows = titles.map((title, i) => ({
      ...fields,
      title,
      list,
      sort: maxSort + 10 * (i + 1),
      created_by: person?.navn ?? null,
    }));
    const { data, error } = await sb.from('todos').insert(rows).select();
    if (error || !data) {
      flash('Klarte ikke å legge til. Prøv igjen.');
      return false;
    }
    const ids = new Set(data.map((d) => d.id));
    setTodos((t) => [...t.filter((x) => !ids.has(x.id)), ...(data as Todo[])]);
    const n = data.length;
    flash(`La til ${n} ${n === 1 ? 'vare' : 'varer'} i handlelisten.`, true);
    return true;
  }

  const visible = useMemo(() => {
    let items = todos.filter((t) => lists.includes(t.list));
    const mineOnly = filter === 'mine' || onlyMine;
    if (mineOnly) items = person ? items.filter((t) => assigneeMatches(t.assignee, person, { family: people })) : [];
    if (filter === 'apne' || hideDone) items = items.filter((t) => !t.done);
    if (dueOnOrBefore) items = items.filter((t) => !t.due || t.due <= dueOnOrBefore);
    items.sort(byOrder);
    return limit ? items.slice(0, limit) : items;
  }, [todos, filter, person, people, hideDone, dueOnOrBefore, limit, listsKey, onlyMine]);

  const suggestions = useMemo(() => assigneeSuggestions(people), [people]);
  const categories = useMemo(
    () => [...new Set(todos.map((t) => t.category).filter(Boolean) as string[])],
    [todos],
  );
  const dlId = useRef(`ansvarlig-${Math.random().toString(36).slice(2, 8)}`).current;
  const catId = `${dlId}-kat`;

  if (!isConfigured) {
    return (
      <div class="todo-notice card">
        <strong>Den delte listen er ikke satt opp ennå.</strong>
        <p class="muted small" style="margin:.3rem 0 0">
          Når Supabase er koblet til, kan alle krysse av og legge til her.
        </p>
      </div>
    );
  }

  const needsMe = (filter === 'mine' || onlyMine) && !person;
  const total = todos.filter((t) => lists.includes(t.list));
  const doneCount = total.filter((t) => t.done).length;

  return (
    <div class="todo">
      <datalist id={dlId}>
        {suggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <datalist id={catId}>
        {categories.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      {showFilters && (
        <div class="todo-toolbar">
          <div class="seg" role="group" aria-label="Filter">
            {(
              [
                ['alle', 'Alle'],
                ['mine', person ? `Mine (${person.navn})` : 'Mine'],
                ['apne', 'Ikke ferdig'],
              ] as [Filter, string][]
            ).map(([key, label]) => (
              <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {label}
              </button>
            ))}
          </div>
          {state === 'klar' && total.length > 0 && (
            <span class="muted small">
              {doneCount} av {total.length} ferdig
            </span>
          )}
        </div>
      )}

      {message && (
        <p class={`todo-flash${message.ok ? ' ok' : ''}`} role="status">
          {message.text}
        </p>
      )}

      {state === 'laster' && <p class="muted">Henter listen …</p>}
      {state === 'feil' && <p class="todo-flash">Klarte ikke å hente listen. Sjekk nettet og last siden på nytt.</p>}
      {state === 'utlogget' && <p class="muted">Logg inn med familiepassordet for å se listen.</p>}
      {needsMe && state === 'klar' && (
        <p class="muted">
          Velg hvem du er på <a href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/min-side/`}>Min side</a>, så
          ser du det som er ditt.
        </p>
      )}

      {state === 'klar' &&
        !needsMe &&
        lists.map((list) => {
          const items = visible.filter((t) => t.list === list);
          if (!items.length && lists.length > 1 && !allowAdd) return null;
          const groups = groupBy(items, (t) => t.category ?? '');
          return (
            <section key={list} class="todo-list" id={`liste-${list}`}>
              {showListHeadings && (
                <h3 class="todo-list-title">
                  <span aria-hidden="true">{LISTS[list].ikon}</span> {LISTS[list].tittel}
                  <span class="muted small"> · {items.filter((t) => !t.done).length} igjen</span>
                </h3>
              )}
              {!items.length && <p class="muted small">{emptyText}</p>}
              {groups.map(([cat, rows]) => (
                <div key={cat} class="todo-group">
                  {cat && <p class="todo-cat">{cat}</p>}
                  <ul>
                    {rows.map((t) =>
                      editing === t.id ? (
                        <li key={t.id} class="todo-item editing">
                          <TodoForm
                            initial={t}
                            lists={lists}
                            dl={dlId}
                            catDl={catId}
                            submitLabel="Lagre"
                            onCancel={() => setEditing(null)}
                            onDelete={() => {
                              if (confirm(`Slette «${t.title}»?`)) {
                                remove(t.id);
                                setEditing(null);
                              }
                            }}
                            onSubmit={async (f) => {
                              await update(t.id, f);
                              setEditing(null);
                              return true;
                            }}
                          />
                        </li>
                      ) : (
                        <TodoItem
                          key={t.id}
                          todo={t}
                          onToggle={() =>
                            update(t.id, { done: !t.done, done_by: !t.done ? (person?.navn ?? null) : null })
                          }
                          onEdit={() => setEditing(t.id)}
                        />
                      ),
                    )}
                  </ul>
                </div>
              ))}
              {allowAdd && (lists.length === 1 || showListHeadings) && (
                <AddRow list={list} lists={lists} dl={dlId} catDl={catId} onAdd={add} />
              )}
              {allowAdd && list === 'handle' && (lists.length === 1 || showListHeadings) && (
                <ImportList
                  existing={todos.filter((t) => t.list === list)}
                  dl={dlId}
                  catDl={catId}
                  onImport={(titles, fields) => addMany(list, titles, fields)}
                />
              )}
            </section>
          );
        })}
    </div>
  );
}

function groupBy<T>(items: T[], key: (t: T) => string): [string, T[]][] {
  const map = new Map<string, T[]>();
  for (const it of items) {
    const k = key(it);
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(it);
  }
  return [...map.entries()];
}

function TodoItem({ todo, onToggle, onEdit }: { todo: Todo; onToggle: () => void; onEdit: () => void }) {
  return (
    <li class={`todo-item${todo.done ? ' done' : ''}`}>
      <label class="todo-check">
        <input type="checkbox" checked={todo.done} onChange={onToggle} />
        <span class="box" aria-hidden="true" />
        <span class="sr-only">{todo.done ? 'Marker som ikke ferdig' : 'Marker som ferdig'}</span>
      </label>
      <button type="button" class="todo-main" onClick={onEdit} title="Trykk for å endre">
        <span class="todo-title">{todo.title}</span>
        <span class="todo-meta">
          {todo.assignee && <span class="chip">👤 {todo.assignee}</span>}
          {todo.cabin && <span class="chip">🏡 {todo.cabin}</span>}
          {todo.due && !todo.done && <span class="chip">📅 {shortDate(todo.due)}</span>}
          {todo.done && todo.done_by && <span class="chip">✓ {todo.done_by}</span>}
          {todo.details && <span class="chip">📝 {todo.details}</span>}
        </span>
      </button>
    </li>
  );
}

function AddRow(props: {
  list: ListKey;
  lists: ListKey[];
  dl: string;
  catDl: string;
  onAdd: (f: Partial<Todo>) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" class="todo-add-btn" onClick={() => setOpen(true)}>
        ＋ Legg til i {LISTS[props.list].tittel.toLowerCase()}
      </button>
    );
  }
  return (
    <div class="todo-add">
      <TodoForm
        initial={{ list: props.list }}
        lists={props.lists}
        dl={props.dl}
        catDl={props.catDl}
        submitLabel="Legg til"
        autoFocus
        keepOpen
        onCancel={() => setOpen(false)}
        onSubmit={props.onAdd}
      />
    </div>
  );
}

function TodoForm(props: {
  initial: Partial<Todo>;
  lists: ListKey[];
  dl: string;
  catDl: string;
  submitLabel: string;
  autoFocus?: boolean;
  /** Tøm skjemaet og la det stå åpent etter lagring (for å legge til flere). */
  keepOpen?: boolean;
  onSubmit: (f: Partial<Todo>) => Promise<boolean>;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const i = props.initial;
  const [title, setTitle] = useState(i.title ?? '');
  const [assignee, setAssignee] = useState(i.assignee ?? '');
  const [due, setDue] = useState(i.due ?? '');
  const [category, setCategory] = useState(i.category ?? '');
  const [details, setDetails] = useState(i.details ?? '');
  const [list, setList] = useState<ListKey>(i.list ?? props.lists[0]);
  const [more, setMore] = useState(Boolean(i.id));
  const [busy, setBusy] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (props.autoFocus) titleRef.current?.focus();
  }, []);

  async function submit(e: Event) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    const ok = await props.onSubmit({
      title: title.trim(),
      assignee: assignee.trim() || null,
      due: due || null,
      category: category.trim() || null,
      details: details.trim() || null,
      list,
    });
    setBusy(false);
    if (ok && props.keepOpen) {
      setTitle('');
      setDetails('');
      titleRef.current?.focus();
    }
  }

  const v = (set: (s: string) => void) => (e: Event) => set((e.target as HTMLInputElement).value);

  return (
    <form class="todo-form" onSubmit={submit}>
      <input
        ref={titleRef}
        type="text"
        placeholder="Hva skal gjøres eller kjøpes?"
        aria-label="Tittel"
        value={title}
        onInput={v(setTitle)}
        maxLength={300}
        required
      />
      {more ? (
        <div class="todo-form-grid">
          <label>
            <span>Hvem</span>
            <input type="text" list={props.dl} value={assignee} onInput={v(setAssignee)} placeholder="Navn eller familie" />
          </label>
          <label>
            <span>Frist</span>
            <input type="date" value={due} onInput={v(setDue)} />
          </label>
          <label>
            <span>Gruppe</span>
            <input type="text" list={props.catDl} value={category} onInput={v(setCategory)} placeholder="Valgfritt" />
          </label>
          {props.lists.length > 1 && (
            <label>
              <span>Liste</span>
              <select value={list} onChange={(e) => setList((e.target as HTMLSelectElement).value as ListKey)}>
                {props.lists.map((l) => (
                  <option key={l} value={l}>
                    {LISTS[l].tittel}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label class="span-all">
            <span>Notat</span>
            <input type="text" value={details} onInput={v(setDetails)} placeholder="Valgfritt" />
          </label>
        </div>
      ) : (
        <button type="button" class="link-btn" onClick={() => setMore(true)}>
          Flere valg (hvem, frist …)
        </button>
      )}
      <div class="todo-form-actions">
        <button class="btn" type="submit" disabled={busy || !title.trim()}>
          {props.submitLabel}
        </button>
        <button class="btn ghost" type="button" onClick={props.onCancel}>
          {props.keepOpen ? 'Ferdig' : 'Avbryt'}
        </button>
        {props.onDelete && (
          <button class="btn ghost danger" type="button" onClick={props.onDelete}>
            Slett
          </button>
        )}
      </div>
    </form>
  );
}
