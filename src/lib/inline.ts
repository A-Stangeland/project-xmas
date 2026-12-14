import { url } from './url';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Enkel inline-Markdown for tekst fra YAML og frontmatter:
 * **fet**, [lenke](/sti/) og [TBD: …] (vises som en tydelig plassholder).
 * Teksten HTML-escapes først, så dette er trygt å bruke med set:html.
 */
export function inline(text: string): string {
  let out = escape(text);
  out = out.replace(/\[(TBD[^\]]*)\]/g, '<span class="tbd" title="Ikke avklart ennå">$1</span>');
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label, href) => `<a href="${url(href)}">${label}</a>`);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return out;
}

export const isTbd = (text: string) => /\[TBD/.test(text);
