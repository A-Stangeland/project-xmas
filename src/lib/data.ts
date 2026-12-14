import { getCollection, getEntry } from 'astro:content';
import type { Day } from './days';
import type { Person } from './people';

export async function site() {
  const e = await getEntry('site', 'hovedinfo');
  if (!e) throw new Error('Mangler hovedinfo i src/data/site.yaml');
  return e.data;
}

export async function people(): Promise<Person[]> {
  const list = (await getCollection('people')).map((p) => ({ id: p.id, ...p.data }));
  // Bygget feiler hvis people.yaml ikke stemmer med cabins.yaml og travel.yaml.
  const hytter = (await getCollection('cabins')).map((c) => c.data);
  const folger = (await getCollection('travel')).map((t) => t.data.navn);
  for (const p of list) {
    const hytte = hytter.find((h) => h.navn === p.hytte);
    if (!hytte?.rom.some((r) => r.navn === p.rom)) {
      throw new Error(`people.yaml: rommet «${p.rom}» for ${p.navn} finnes ikke på ${p.hytte} i cabins.yaml`);
    }
    if (!folger.includes(p.reisefolge)) {
      throw new Error(`people.yaml: reisefølget «${p.reisefolge}» for ${p.navn} finnes ikke i travel.yaml`);
    }
  }
  return list;
}

export async function cabins() {
  return (await getCollection('cabins')).map((c) => ({ id: c.id, ...c.data })).sort((a, b) => a.id.localeCompare(b.id));
}

export async function travel() {
  return (await getCollection('travel')).map((t) => ({ id: t.id, ...t.data }));
}

/** Program og måltider slått sammen per dato, sortert. */
export async function days(): Promise<Day[]> {
  const program = (await getCollection('program')).map((p) => p.data);
  const meals = (await getCollection('meals')).map((m) => m.data);
  const dates = [...new Set([...program.map((p) => p.dato), ...meals.map((m) => m.dato)])].sort();
  return dates.map((dato) => {
    const p = program.find((x) => x.dato === dato);
    const m = meals.find((x) => x.dato === dato);
    return {
      dato,
      navn: p?.navn ?? m?.navn ?? dato,
      kort: p?.kort ?? dato,
      hendelser: p?.hendelser ?? [],
      maltider: m?.maltider ?? [],
      retter: m?.retter ?? [],
    };
  });
}

export async function page(id: string) {
  const e = await getEntry('sider', id);
  if (!e) throw new Error(`Mangler src/content/sider/${id}.md`);
  return e;
}

export const DATA_FILES = {
  site: 'src/data/site.yaml',
  people: 'src/data/people.yaml',
  cabins: 'src/data/cabins.yaml',
  travel: 'src/data/travel.yaml',
  program: 'src/data/program.yaml',
  meals: 'src/data/meals.yaml',
};
