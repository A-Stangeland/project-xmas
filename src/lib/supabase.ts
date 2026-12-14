import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const URL = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY as string | undefined;
export const FAMILY_EMAIL = import.meta.env.PUBLIC_FAMILY_EMAIL as string | undefined;

/** Samme nøkkel leses av låse-skriptet i Base.astro, så siden ikke blinker ved innlasting. */
export const AUTH_STORAGE_KEY = 'juleplan-auth';

export const isConfigured = Boolean(URL && KEY && FAMILY_EMAIL);

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient | null {
  if (!isConfigured) return null;
  if (!client) {
    client = createClient(URL!, KEY!, {
      auth: { storageKey: AUTH_STORAGE_KEY, persistSession: true, autoRefreshToken: true },
    });
  }
  return client;
}

export type TodoList = 'felles' | 'handle' | 'oppgaver' | 'opphold';

export const LISTS: Record<TodoList, { tittel: string; ikon: string; beskrivelse: string }> = {
  oppgaver: { tittel: 'Oppgaver', ikon: '📋', beskrivelse: 'Ting som må gjøres før vi drar' },
  handle: { tittel: 'Handleliste', ikon: '🛒', beskrivelse: 'Hva som skal kjøpes, og av hvem' },
  felles: { tittel: 'Felles utstyr', ikon: '🎁', beskrivelse: 'Hva som skal tas med til hyttene' },
  opphold: { tittel: 'På hytta', ikon: '🏡', beskrivelse: 'Ting vi gjør sammen mens vi er der' },
};

export interface Todo {
  id: string;
  list: TodoList;
  category: string | null;
  title: string;
  details: string | null;
  assignee: string | null;
  cabin: string | null;
  due: string | null;
  done: boolean;
  done_by: string | null;
  created_by: string | null;
  sort: number;
  created_at: string;
  updated_at: string;
}
