# 🎄 Juleplan 2026

Felles planlegging av jula 2026 for begge familiene, i to leide hytter. Her samler vi alt av reise, hytter, måltider, handlelister, pakkelister, program og oppgaver.

**Nettstedet for familien:** [TBD: lenke til nettstedet når det er publisert]

## Hva finnes her?

| Del | Innhold |
|---|---|
| **Prosjekt** | Mandat (mål og rammer), arbeidsstrømmer, oppgaveliste, beslutningslogg og risiko |
| **Tidsplan** | Nedtelling til avreise og program dag for dag |
| **Reise** | Hvem reiser når, og hvordan |
| **Hytter** | Hvem bor hvor |
| **Mat** | Måltidsplan og handleliste |
| **Pakkeliste** | Hva hver person og hver hytte må ha med |

Alt innhold ligger som Markdown i [`docs/`](docs/) og publiseres automatisk som et nettsted ved hver push til `main`.

## Kom i gang (for oss to)

Krever [uv](https://docs.astral.sh/uv/).

```bash
git clone https://github.com/A-Stangeland/project-xmas.git
cd project-xmas
uv sync
uv run mkdocs serve        # forhåndsvisning på http://127.0.0.1:8000
```

## Slik jobber vi

1. `git pull` før du begynner.
2. Gjør endringene. Bruk gjerne Claude Code, som følger reglene i [`AGENTS.md`](AGENTS.md).
3. `uv run mkdocs build --strict` for å sjekke at alt bygger.
4. `git commit` og `git push`. Nettstedet oppdateres automatisk.

Skriveregler, ID-er (T-/B-/R-), statusikoner og personvernregler står i [`AGENTS.md`](AGENTS.md).

> [!IMPORTANT]
> **Personvern:** Nettstedet er offentlig. Ikke legg inn adresser, telefonnumre, nøkkel- eller dørkoder, wifi-passord eller bookingnumre. Slikt deler vi i familiechatten.
