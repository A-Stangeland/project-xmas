# AGENTS.md: operating manual for this repo

This file is for AI agents (Claude Code and others) **and** for the two human planners. Read it before you change anything.

## 1. Purpose and audience

This repo is the shared planning workspace for **Christmas 2026**. Two families are joining up and staying in **two borrowed cabins** (Hytte 1 and Hytte 2). The project is about **coordination**: travel, cabins, meals, shopping, packing, the programme, and who does what. **Budget and cost tracking are out of scope.**

| Audience | Role | How they use it |
|---|---|---|
| Aleks and his wife | Planners and owners | Edit Markdown in this repo with git and Claude Code |
| Extended family | Readers | Read the published website (MkDocs Material on GitHub Pages) |

Everything under `docs/` is published to a **public** website.

## 2. Language rules

- **All content under `docs/` and in `README.md` is written in Norwegian (bokmål).** Use a warm, clear, practical tone suited to family members of every age.
- Configuration, code, commit-message conventions and this file are in English.
- Commit messages: short, in Norwegian or English, written in the imperative (for example `Legg til middagsplan for 1. juledag`).

## 3. Repo map

```
docs/                       → published website (Norwegian)
  index.md                  → Forside: «Kort fortalt», key facts, status at a glance
  prosjekt/mandat.md        → Charter: goals, success criteria, scope, key dates, roles
  prosjekt/arbeidsstrommer.md → Workstreams, each with one owner and a status
  prosjekt/oppgaver.md      → Task tracker (T-xxx)
  prosjekt/beslutninger.md  → Decision log (B-xxx)
  prosjekt/risiko.md        → Risks and open questions (R-xxx)
  tidsplan/nedtelling.md    → Master timeline before departure (milestones)
  tidsplan/program.md       → Day-by-day programme during the stay
  reise.md                  → Who travels when and how
  hytter.md                 → Who stays in which cabin and room, practical info
  mat/maltidsplan.md        → Meal plan: day × meal × cabin, with owners
  mat/handleliste.md        → Shopping list with checkboxes
  pakkeliste.md             → Packing list with checkboxes
  assets/                   → Images and favicon
mkdocs.yml                  → Site config and navigation (nav)
.github/workflows/deploy.yml → Builds and deploys to GitHub Pages on every push to main
```

## 4. Content conventions

These follow consulting-style communication: lead with the answer, give every item one owner, and keep decisions traceable.

### 4.1 Page structure
- **Bottom line up front.** Every page starts, right after the H1, with this box:
  ```markdown
  !!! abstract "Kort fortalt"
      - 2–4 bullets: what the reader needs to know or do now.
  ```
  Keep it current. It is the first thing to update when the page changes.
- Use **tables** for anything with several attributes (who, what, when, status), and **checklists** (`- [ ]`) for lists people tick off.
- Use admonitions: `!!! warning` for deadlines and risks, `!!! info` for background, `!!! tip` for good advice.
- Keep headings short and descriptive. Never skip heading levels.

### 4.2 IDs (never reuse or renumber)
| Prefix | Used for | File |
|---|---|---|
| `T-001` | Task | `prosjekt/oppgaver.md` |
| `B-001` | Decision | `prosjekt/beslutninger.md` |
| `R-001` | Risk or open question | `prosjekt/risiko.md` |

Cross-reference by ID, for example "Se B-003". Done tasks stay in the table with status ✅ and are never deleted.

### 4.3 Status legend (use exactly these)
⬜ Ikke startet · 🟡 Pågår · ✅ Ferdig · 🔴 Blokkert

### 4.4 Project-management rules
- **Charter → workstreams → tasks.** Every task belongs to one workstream.
- **Ownership is split by family, not by workstream (B-012).** Aleks and Sunni share all workstreams. Aleks follows up the Stangeland family; Sunni follows up the Øyen Aas family. Workstream tables have no owner column.
- **Every task has one owner and a deadline.** The owner is a single named person when one person does the work, or "Aleks og Sunni" when both families must be followed up. Never "alle".
- **Planning deadline is fre. 18.12. (B-013).** Default new planning tasks and open questions to that date; buying and packing tasks run until departure tir. 22.12.
- **When a decision is made, log it** in `beslutninger.md`: what was decided, why, who decided, and when.
- **Unknowns and risks** go in `risiko.md` with an owner and a mitigation. When an open question is answered, close the R-item and log a B-item.
- **Keep everything consistent.** If a change affects dates, tasks or owners, update `oppgaver.md`, `tidsplan/nedtelling.md`, the relevant topic page, and the status on `index.md` in the same commit.

### 4.5 Formats
- Dates use Norwegian format: `tir. 23.12.` or `23.12.2026`. Times use 24-hour format: `14:30`.
- Christmas terms: lille julaften (23.12.), julaften (24.12.), 1. juledag (25.12.), 2. juledag (26.12.).
- Unknown facts use a visible placeholder, `[TBD: beskrivelse]`. Never guess facts such as names, dates or places. Ask instead.
- "Sist oppdatert" is added automatically by the git-revision-date plugin. Do not write it by hand.

### 4.6 Privacy (the site is PUBLIC)
**Never** put any of the following in `docs/`:
- addresses or exact cabin locations (a municipality or area name is fine)
- phone numbers, email addresses
- door codes, key-box codes, alarm codes, Wi-Fi passwords
- booking or reference numbers, payment details
- sensitive personal information (health beyond "allergier/kosthold" notes, and so on)

Share those details in the family's private chat instead. On a page, you may write "Se familiechatten".

## 5. Adding a page
1. Create the file under `docs/` (Norwegian file name without æøå, lowercase, `-` between words, for example `docs/aktiviteter.md`).
2. Add it to `nav` in `mkdocs.yml`.
3. Start it with an H1 and the «Kort fortalt» box.
4. Link it from the relevant existing pages.
5. Run `uv run mkdocs build --strict`.

## 6. Workflow
Both planners commit straight to `main`, so there are no branches or PRs.

1. `git pull` before you start, because the other person may have pushed.
2. Make your edits. Keep changes small and focused.
3. `uv run mkdocs build --strict`. It must pass without warnings, since broken links and nav fail the build.
4. Commit with a clear message, then `git push`. GitHub Actions publishes the site automatically.

Agent-specific:
- Do not invent facts. Use `[TBD: …]` and tell the user what is missing.
- After editing, briefly summarise which pages changed and any consistency updates you made (tasks, timeline, front page).
- Check the privacy rules (§4.6) before every commit.

## 7. Commands
```bash
uv sync                          # install dependencies (first time)
uv run mkdocs serve              # local preview at http://127.0.0.1:8000
uv run mkdocs build --strict     # build and validate (run before every push)
```
