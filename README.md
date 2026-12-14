# 🎄 Juleplan 2026

Felles planlegging av jula 2026 for familiene Øyen Aas og Stangeland. Her samler vi program, mat, gjøremål, pakkeliste, hytter og reise.

**Nettstedet for familien:** https://a-stangeland.github.io/project-xmas/ (familiepassordet står i familiechatten)

## Hva finnes her?

| Del | Innhold |
|---|---|
| **Hjem** | Nedtelling til avreise, og «I dag» med program og mat mens vi er på hytta |
| **Program** | Hva som skjer hver dag |
| **Mat** | Måltidsplan, kosthold og den delte handlelisten |
| **Gjøremål** | Felles liste som alle kan krysse av og legge til i: oppgaver, handleliste, felles utstyr og ting på hytta |
| **Pakkeliste** | Felles utstyr og personlig pakkeliste |
| **Hytter** og **Reise** | Hvem sover hvor, og hvem reiser når |
| **Min side** | Velg navnet ditt og se det som gjelder deg |
| **Planlegging** | For oss to: mandat, oppgaver, beslutninger, risiko og nedtelling |

Innholdet ligger som Markdown og YAML i [`src/content/`](src/content/) og [`src/data/`](src/data/), og publiseres automatisk ved hver push til `main`. Den delte gjøremålslisten ligger i Supabase (se [`supabase/`](supabase/)).

## Kom i gang (for oss to)

Krever [Node.js](https://nodejs.org/) 22 eller nyere.

```bash
git clone https://github.com/A-Stangeland/project-xmas.git
cd project-xmas
npm install
cp .env.example .env       # fyll inn Supabase-verdiene (sjekkes aldri inn)
npm run dev                # forhåndsvisning på http://localhost:4321/project-xmas/
```

## Slik jobber vi

1. `git pull` før du begynner.
2. Gjør endringene. Bruk gjerne Claude Code, som følger reglene i [`AGENTS.md`](AGENTS.md).
3. `npm run build` for å sjekke at alt bygger.
4. `git commit` og `git push`. Nettstedet oppdateres automatisk.

Skriveregler, ID-er (T-/B-/R-), statusikoner og personvernregler står i [`AGENTS.md`](AGENTS.md).

> [!IMPORTANT]
> **Personvern:** Repoet og innholdet er offentlig. Ikke legg inn adresser, telefonnumre, nøkkel- eller dørkoder, wifi-passord, bookingnumre eller familiepassordet. Slikt deler vi i familiechatten.
