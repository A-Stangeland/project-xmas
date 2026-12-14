import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Status, som i AGENTS.md: ⬜ Ikke startet · 🟡 Pågår · ✅ Ferdig · 🔴 Blokkert */
const status = z.enum(['ikke-startet', 'pagar', 'ferdig', 'blokkert']);

/** Dato som tekst, f.eks. "2026-12-24". */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Bruk formatet ÅÅÅÅ-MM-DD');

/** Alle Markdown-sider har tittel og «Kort fortalt» (2–4 punkter). */
const pageSchema = z.object({
  title: z.string(),
  kortFortalt: z.array(z.string()).min(1).max(5),
  beskrivelse: z.string().optional(),
  rekkefolge: z.number().default(100),
});

const sider = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/sider' }),
  schema: pageSchema,
});

const planlegging = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/planlegging' }),
  schema: pageSchema,
});

const site = defineCollection({
  loader: file('src/data/site.yaml'),
  schema: z.object({
    tittel: z.string(),
    sted: z.string(),
    avreise: isoDate,
    hjemreise: isoDate,
    planleggingsfrist: isoDate,
    antall: z.string(),
    prosjektledere: z.string(),
  }),
});

const people = defineCollection({
  loader: file('src/data/people.yaml'),
  schema: z.object({
    navn: z.string(),
    familie: z.string(),
    hytte: z.enum(['Hytte 1', 'Hytte 2']),
    rom: z.string(),
    reisefolge: z.string(),
    usikker: z.boolean().default(false),
  }),
});

const cabins = defineCollection({
  loader: file('src/data/cabins.yaml'),
  schema: z.object({
    navn: z.string(),
    eier: z.string(),
    kortnavn: z.string(),
    beskrivelse: z.string(),
    fakta: z.array(z.object({ label: z.string(), verdi: z.string() })),
    rom: z.array(z.object({ navn: z.string(), personer: z.number(), seng: z.string(), merknad: z.string().optional() })),
    fasiliteter: z.string(),
  }),
});

const program = defineCollection({
  loader: file('src/data/program.yaml'),
  schema: z.object({
    dato: isoDate,
    navn: z.string(),
    kort: z.string(),
    hendelser: z.array(
      z.object({ tid: z.string(), hva: z.string(), hvor: z.string().default(''), hvem: z.string().default('') }),
    ),
  }),
});

const meals = defineCollection({
  loader: file('src/data/meals.yaml'),
  schema: z.object({
    dato: isoDate,
    navn: z.string(),
    maltider: z.array(
      z.object({
        maltid: z.string(),
        hva: z.string(),
        hvor: z.string(),
        ansvarlig: z.string(),
        status,
      }),
    ),
    retter: z
      .array(z.object({ rett: z.string(), detaljer: z.string().default(''), ansvarlig: z.string(), status }))
      .default([]),
    notat: z.string().optional(),
  }),
});

const travel = defineCollection({
  loader: file('src/data/travel.yaml'),
  schema: z.object({
    navn: z.string(),
    personer: z.string(),
    fra: z.string(),
    avreise: z.string(),
    ankomst: z.string(),
    transport: z.string(),
    til: z.string(),
    kontakt: z.string(),
    hjemreise: z.string(),
    hjemreiseTransport: z.string(),
    status,
  }),
});

export const collections = { sider, planlegging, site, people, cabins, program, meals, travel };
