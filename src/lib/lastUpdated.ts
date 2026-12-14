import { execFileSync } from 'node:child_process';
import { shortDate } from './dates';

/** Dato for siste commit som endret filen (ÅÅÅÅ-MM-DD). Faller tilbake til byggedato. */
export function lastUpdatedIso(filePath?: string): string {
  let iso = '';
  if (filePath) {
    try {
      iso = execFileSync('git', ['log', '-1', '--format=%cs', '--', filePath], { encoding: 'utf8' }).trim();
    } catch {
      /* git ikke tilgjengelig */
    }
  }
  return iso || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Oslo' }).format(new Date());
}

/** «Sist oppdatert» for én eller flere kildefiler, f.eks. «man. 14.12.2026». */
export function lastUpdated(files: string[]): string {
  const iso = files.map(lastUpdatedIso).sort().at(-1) ?? lastUpdatedIso();
  return `${shortDate(iso)}${iso.slice(0, 4)}`;
}
