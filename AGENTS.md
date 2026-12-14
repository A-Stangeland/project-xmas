# AGENTS.md: operating manual for this repo

This file is for AI agents (Claude Code and others) **and** for the two human planners. Read it before you change anything.

## 1. Purpose and audience

This repo is the shared planning workspace for **Christmas 2026**. Two families are joining up and staying in **two borrowed cabins** (Hytte 1 and Hytte 2). The project is about **coordination**: travel, cabins, meals, shopping, packing, the programme, and who does what. **Budget and cost tracking are out of scope.**

| Audience | Role | How they use it |
|---|---|---|
| Aleks and Sunni | Planners and owners | Edit Markdown/YAML in this repo with git and Claude Code. Use the **Planlegging** tab. |
| Extended family | Participants | Use the website on their phones: programme, meals, packing, the shared to-do list, and «Min side» |

The website is built with **Astro** and published to **GitHub Pages** (https://a-stangeland.github.io/project-xmas/). It is **participant-first**: the project-management pages live under the last tab, **Planlegging** (B-016).

The site shows a **family-password screen**. The password logs into one shared Supabase account, and only that account can read or write the shared to-do list (row-level security). **Everything else in the repo, including all page content, is public on GitHub**, so the privacy rules in §4.6 apply in full.

## 2. Language rules

- **All content under `src/content/`, `src/data/`, `supabase/seed.sql`, all user-facing text in components, and `README.md` is written in Norwegian (bokmål).** Use a warm, clear, practical tone suited to family members of every age.
- Configuration, code, code comments where practical, commit-message conventions and this file are in English. (Existing Norwegian code comments are fine.)
- Commit messages: short, in Norwegian or English, written in the imperative (for example `Legg til middagsplan for 1. juledag`).

## 3. Repo map

```
src/
  data/                       → structured, date-based content (YAML, validated)
    site.yaml                 → key facts: place, departure/return dates, planning deadline, head count
    people.yaml               → everyone: first name, family, cabin, room, travel group («Hvem er du?», Min side)
    cabins.yaml               → cabin facts and rooms (Hytter page)
    travel.yaml               → travel groups (Reise page, Min side)
    program.yaml              → day-by-day programme (Program page, «I dag» view)
    meals.yaml                → meal plan per day, with dishes and owners (Mat page, «I dag» view)
  content/
    sider/*.md                → participant pages: frontmatter (title, «Kort fortalt») + prose
    planlegging/*.md          → project management (Planlegging tab):
      oversikt.md             →   status per workstream
      mandat.md               →   charter: goals, success criteria, scope, key dates, roles
      arbeidsstrommer.md      →   workstreams and status
      oppgaver.md             →   task tracker (T-xxx)
      beslutninger.md         →   decision log (B-xxx)
      risiko.md               →   risks and open questions (R-xxx)
      nedtelling.md           →   milestones before departure
  content.config.ts           → schemas for all of the above (the build fails on invalid data)
  pages/                      → one .astro file per page/route
  islands/                    → interactive Preact components (password gate, to-do list, Min side, «I dag», «Hvem er du?»)
  layouts/, components/, lib/, styles/, plugins/
supabase/schema.sql           → table + RLS policies for the shared to-do list (run once in Supabase)
supabase/seed.sql             → one-time import of the lists (already run; do not re-run)
public/                       → favicon and static files
astro.config.mjs              → site config (base path /project-xmas)
.github/workflows/deploy.yml  → builds and deploys to GitHub Pages on every push to main
```

### Where does each kind of information live?

| Information | Lives in | Edited by |
|---|---|---|
| Programme, meals, cabins, rooms, people, travel | `src/data/*.yaml` | Aleks/Sunni via git |
| Page intros, «Kort fortalt», prose, diet notes, personal packing checklist | `src/content/sider/*.md` | Aleks/Sunni via git |
| Charter, workstreams, tasks (T), decisions (B), risks (R), milestones | `src/content/planlegging/*.md` | Aleks/Sunni via git |
| **Shared gear, shopping list, participant tasks, tasks during the stay** | **Supabase table `todos`** (B-017) | **Anyone in the family, on the website** |

Do **not** add shared gear, shopping items or participant to-dos to Markdown or YAML; they belong in the shared list. The T-tracker in `planlegging/oppgaver.md` remains the planners' project tracker. When a T-item is something a participant must do, it can *also* be added to the shared list, in plain words without the T-ID (see §4.2).

## 4. Content conventions

These follow consulting-style communication: lead with the answer, give every item one owner, and keep decisions traceable.

### 4.1 Page structure
- **Bottom line up front.** Every Markdown page has a `kortFortalt` list in its frontmatter (1–5 bullets, ideally 2–4). The layout renders it as the first box after the H1. Keep it current; it is the first thing to update when the page changes.
  ```markdown
  ---
  title: Reise
  kortFortalt:
    - Vi **drar tir. 22.12.** og **hjem lør. 26.12.**
    - "**Aleks** følger opp Stangeland." # quote bullets that start with ** or contain ": "
  ---
  ```
  The front page shows the countdown / «I dag» view above «Kort fortalt»; that is intentional.
- Use **tables** for anything with several attributes (who, what, when, status), and **checklists** (`- [ ]`) for lists people tick off by themselves.
- Boxes use directive syntax (`remark-directive`):
  ```markdown
  :::warning[Vinterføre]
  Sjekk føremelding før avreise.
  :::
  ```
  Allowed types: `warning` (deadlines and risks), `info` (background), `tip` (good advice), `note`, `abstract`. Unknown types fail the build.
- Internal links start with `/` and end with `/`, without the base path: `[Reise](/reise/)`, `[Risiko](/planlegging/risiko/)`. The base path is added automatically.
- Keep headings short and descriptive. Never skip heading levels.

### 4.2 IDs (never reuse or renumber)
| Prefix | Used for | File |
|---|---|---|
| `T-001` | Task | `src/content/planlegging/oppgaver.md` |
| `B-001` | Decision | `src/content/planlegging/beslutninger.md` |
| `R-001` | Risk or open question | `src/content/planlegging/risiko.md` |

Cross-reference by ID, for example "Se B-003". Done tasks stay in the table with status ✅ and are never deleted.

**IDs belong only in the Planlegging tab** (`src/content/planlegging/`). Do not mention T-, B- or R-IDs on participant pages, in `src/data/*.yaml`, in components, or in the shared to-do list. Participants don't need them; state the fact or decision in plain words instead.

### 4.3 Status legend (use exactly these)
In Markdown tables: ⬜ Ikke startet · 🟡 Pågår · ✅ Ferdig · 🔴 Blokkert
In YAML (`status:` fields): `ikke-startet` · `pagar` · `ferdig` · `blokkert` (rendered as coloured badges).

### 4.4 Project-management rules
- **Charter → workstreams → tasks.** Every task belongs to one workstream.
- **Ownership is split by family, not by workstream (B-012).** Aleks and Sunni share all workstreams. Aleks follows up the Stangeland family; Sunni follows up the Øyen Aas family. Workstream tables have no owner column.
- **Every task has one owner and a deadline.** The owner is a single named person when one person does the work, or "Aleks og Sunni" when both families must be followed up. Never "alle" in the T-tracker. (In the shared to-do list and the programme, «Alle» is fine.)
- **Planning deadline is fre. 18.12. (B-013).** Default new planning tasks and open questions to that date; buying and packing tasks run until departure tir. 22.12.
- **When a decision is made, log it** in `beslutninger.md`: what was decided, why, who decided, and when.
- **Unknowns and risks** go in `risiko.md` with an owner and a mitigation. When an open question is answered, close the R-item and log a B-item.
- **Keep everything consistent.** If a change affects dates, tasks or owners, update `oppgaver.md`, `nedtelling.md`, the relevant YAML/topic page, `planlegging/oversikt.md` (status) and, if needed, `sider/hjem.md` in the same commit.
- Owner/assignee text is matched to people for «Min side»: a first name (`Nils`), a family name from `people.yaml` (`Stangeland`, `Øyen Aas`), or `Alle`. Write owners so they match.

### 4.5 Formats
- Dates in text use Norwegian format: `tir. 23.12.` or `23.12.2026`. Times use 24-hour format: `14:30`.
- Dates in YAML `dato`/`avreise`/… fields use ISO format in quotes: `"2026-12-24"`.
- Christmas terms: lille julaften (23.12.), julaften (24.12.), 1. juledag (25.12.), 2. juledag (26.12.).
- Unknown facts use a visible placeholder, `[TBD: beskrivelse]` (works in Markdown and YAML). Never guess facts such as names, dates or places. Ask instead.
- "Sist oppdatert" is computed from git history at build time. Do not write it by hand.
- In YAML strings you can use `**fet**`, `[lenke](/sti/)` and `[TBD: …]`.

### 4.6 Privacy (the repo and its content are PUBLIC)
**Never** put any of the following in the repo (Markdown, YAML, code, seed data) **or** in the shared to-do list:
- addresses or exact cabin locations (a municipality or area name is fine)
- phone numbers, email addresses (except the dedicated, non-personal family-account address in GitHub variables / `.env`)
- door codes, key-box codes, alarm codes, Wi-Fi passwords
- **the family password**, Supabase secret/service-role keys, or any other secret
- booking or reference numbers, payment details
- sensitive personal information (health beyond "allergier/kosthold" notes, and so on)

Share those details in the family's private chat instead. On a page, you may write "Se familiechatten".

The Supabase **URL, publishable key and family-account email** are public by design (they ship in the page's JavaScript). They live in GitHub repository *variables* and in a local `.env` that git ignores. Never commit `.env`.

## 5. Adding a page
1. Create the Markdown file in `src/content/sider/` (or `src/content/planlegging/` for project pages) with `title` and `kortFortalt` frontmatter. File names: Norwegian without æøå, lowercase, `-` between words (for example `aktiviteter.md`).
2. Participant page: create `src/pages/<navn>.astro` (copy `reise.astro` or `pakkeliste.astro` as a pattern) and add it to `NAV` in `src/layouts/Base.astro`. Planning pages under `planlegging/` are picked up automatically.
3. Link it from the relevant existing pages.
4. Run `npm run build`.

## 6. Workflow
Both planners commit straight to `main`, so there are no branches or PRs.

1. `git pull` before you start, because the other person may have pushed.
2. Make your edits. Keep changes small and focused.
3. `npm run build`. It runs `astro check` and the build, and must pass. Invalid YAML/frontmatter, unknown box types and type errors fail it.
4. Commit with a clear message, then `git push`. GitHub Actions publishes the site automatically.

Agent-specific:
- Do not invent facts. Use `[TBD: …]` and tell the user what is missing.
- After editing, briefly summarise which pages/data files changed and any consistency updates you made (tasks, milestones, status).
- Check the privacy rules (§4.6) before every commit.
- Do not change the shared to-do data in Supabase unless the user explicitly asks; it belongs to the whole family.

## 7. Commands
```bash
npm install                      # install dependencies (first time)
cp .env.example .env             # then fill in the Supabase values (never commit .env)
npm run dev                      # local preview at http://localhost:4321/project-xmas/
npm run build                    # type-check and build (run before every push)
```
Without a `.env`, the site builds and runs with no password screen, and the shared lists show "ikke satt opp ennå". That's handy for working on layout and content.
