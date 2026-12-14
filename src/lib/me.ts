import { useEffect, useState } from 'preact/hooks';

const KEY = 'juleplan-meg';
const EVENT = 'juleplan:meg';

export function getMe(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setMe(id: string | null) {
  if (id) localStorage.setItem(KEY, id);
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: id }));
}

/** Hvem er du? (person-id lagret på denne enheten). Oppdateres i alle øyer når den endres. */
export function useMe(): [string | null, (id: string | null) => void] {
  const [me, setState] = useState<string | null>(null);
  useEffect(() => {
    setState(getMe());
    const on = () => setState(getMe());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return [me, setMe];
}
