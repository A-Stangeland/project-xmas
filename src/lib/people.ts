export interface Person {
  id: string;
  navn: string;
  familie: string;
  hytte: string;
  rom: string;
  reisefolge: string;
}

const norm = (s: string) => s.toLocaleLowerCase('nb').normalize('NFC');

function containsWord(haystack: string, needle: string): boolean {
  if (!needle) return false;
  const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}])${esc}($|[^\\p{L}])`, 'u').test(haystack);
}

/**
 * Gjelder en ansvarlig-tekst denne personen? Treffer på fornavn («Nils», «Aleks og Sunni»,
 * «Familien til Aleks») eller familienavn («Øyen Aas handler inn»). «Alle» treffer alle.
 */
export function assigneeMatches(
  assignee: string | null | undefined,
  person: Person,
  { includeAlle = true }: { includeAlle?: boolean } = {},
): boolean {
  if (!assignee) return false;
  const a = norm(assignee);
  if (includeAlle && containsWord(a, 'alle')) return true;
  return containsWord(a, norm(person.navn)) || containsWord(a, norm(person.familie));
}

/** Forslag til «ansvarlig»-feltet: alle fornavn, familier og noen faste grupper. */
export function assigneeSuggestions(people: Person[]): string[] {
  const set = new Set<string>(['Alle']);
  for (const p of people) set.add(p.navn);
  for (const p of people) set.add(p.familie);
  return [...set];
}
