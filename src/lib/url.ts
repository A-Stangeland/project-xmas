/** Lag en lenke innenfor nettstedet, med base-stien foran: url('/mat/') → '/project-xmas/mat/' */
export function url(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (/^(https?:)?\/\//.test(path) || path.startsWith('#')) return path;
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}
