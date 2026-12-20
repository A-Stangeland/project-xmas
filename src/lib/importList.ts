// Leser en liste med varer fra en fil (Excel .xlsx eller .csv/.txt).
// Bare første kolonne i første ark brukes: én vare per rad.

/** Samme grense som databasen (todos.title). */
export const MAX_TITLE = 300;
/** Vern mot at noen velger et helt regneark ved en feil. */
export const MAX_ROWS = 200;

export const ACCEPT = [
  '.xlsx',
  '.csv',
  '.txt',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv',
  'text/plain',
].join(',');

export class ImportError extends Error {}

function extension(name: string) {
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : '';
}

function cellText(v: unknown): string {
  if (v == null) return '';
  if (v instanceof Date) return v.toLocaleDateString('nb-NO');
  return String(v);
}

function clean(values: unknown[]): { names: string[]; truncated: boolean } {
  const names = values
    .map((v) => cellText(v).replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE))
    .filter(Boolean);
  return { names: names.slice(0, MAX_ROWS), truncated: names.length > MAX_ROWS };
}

async function readXlsx(file: File): Promise<unknown[]> {
  // Lastes først når noen faktisk importerer, så vanlige sidevisninger ikke blir tyngre.
  const { readSheet } = await import('read-excel-file/browser');
  const rows = await readSheet(file);
  return rows.map((row) => row[0]);
}

async function readText(file: File): Promise<unknown[]> {
  const text = (await file.text()).replace(/^\uFEFF/, '');
  return text.split(/\r?\n/).map((line) => {
    // Første kolonne: alt før første semikolon/komma/tab (utenfor anførselstegn).
    const m = /^\s*"((?:[^"]|"")*)"/.exec(line);
    if (m) return m[1].replace(/""/g, '"');
    return line.split(/[;\t,]/)[0];
  });
}

/** Les varenavn fra filen. Kaster ImportError med en melding som kan vises direkte. */
export async function readItemNames(file: File): Promise<{ names: string[]; truncated: boolean }> {
  const ext = extension(file.name);
  let values: unknown[];
  if (ext === 'xls') {
    throw new ImportError('Gamle .xls-filer støttes ikke. Åpne filen i Excel og lagre den som .xlsx.');
  } else if (ext === 'xlsx') {
    try {
      values = await readXlsx(file);
    } catch {
      throw new ImportError('Klarte ikke å lese Excel-filen. Er det en vanlig .xlsx-fil?');
    }
  } else if (ext === 'csv' || ext === 'txt') {
    values = await readText(file);
  } else {
    throw new ImportError('Velg en Excel-fil (.xlsx) eller en .csv-fil.');
  }
  const result = clean(values);
  if (!result.names.length) throw new ImportError('Fant ingen varer i første kolonne i filen.');
  return result;
}

const HEADER_WORDS = new Set([
  'vare',
  'varer',
  'varenavn',
  'navn',
  'hva',
  'produkt',
  'produkter',
  'handleliste',
  'handlelista',
  'item',
  'items',
]);

/** Ser teksten ut som en kolonneoverskrift (f.eks. «Vare»)? */
export function looksLikeHeader(s: string) {
  return HEADER_WORDS.has(s.toLowerCase().replace(/[:.]$/, '').trim());
}

/** Nøkkel for å finne duplikater: små bokstaver og ett mellomrom. */
export function normalizeTitle(s: string) {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}
