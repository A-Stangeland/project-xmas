# Oppsett av den delte gjøremålslisten (Supabase)

Gjøres én gang, og tar ca. 10 minutter. Se B-016, B-017 og T-019.

## 1. Lag prosjektet

1. Logg inn på [supabase.com](https://supabase.com) og lag et nytt prosjekt (gratisnivået holder).
2. Velg en region i Europa, for eksempel Frankfurt eller Stockholm.
3. Databasepassordet trenger du ikke senere, men ta vare på det i en passordhåndterer.

## 2. Slå av registrering

**Authentication → Sign In / Providers**:

- La **Email** være på.
- Slå **av** «Allow new users to sign up». Da er familiekontoen den eneste brukeren som finnes.

## 3. Lag familiekontoen

**Authentication → Users → Add user → Create new user**:

- **E-post:** en adresse som ikke er personlig, for eksempel et nytt alias. Den blir synlig i nettsidens kode.
- **Passord:** familiepassordet. Velg noe som er lett å skrive på mobil, men ikke lett å gjette (gjerne 3–4 ord). Del det **bare i familiechatten**, aldri i repoet.
- Huk av for **Auto Confirm User**.

## 4. Lag tabellen og fyll den

**SQL Editor → New query**:

1. Lim inn hele [`schema.sql`](schema.sql) og trykk **Run**.
2. Lim inn hele [`seed.sql`](seed.sql) og trykk **Run**. Dette gjøres **bare én gang**.

## 5. Koble nettsiden til

Hent verdiene under **Project Settings → API Keys** (Project URL og *Publishable key*, som starter med `sb_publishable_`). Bruk **aldri** *secret*- eller *service_role*-nøkkelen.

**Lokalt:** fyll inn `.env` (kopi av `.env.example`):

```
PUBLIC_SUPABASE_URL=https://<prosjekt>.supabase.co
PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
PUBLIC_FAMILY_EMAIL=<e-posten til familiekontoen>
```

**GitHub:** gå til *Settings → Secrets and variables → Actions → Variables* og legg inn de samme tre som **repository variables**.

## 6. Sjekk at det virker

- `npm run dev`. Siden skal be om passord, og etter innlogging skal listene vises.
- Åpne siden i to vinduer. Kryss av i det ene, og se at det oppdateres i det andre.
- Uten innlogging skal databasen ikke gi ut noe:
  ```bash
  set -a; . ./.env; set +a
  curl -s "$PUBLIC_SUPABASE_URL/rest/v1/todos?select=id" -H "apikey: $PUBLIC_SUPABASE_PUBLISHABLE_KEY"
  # forventet: [] eller en feilmelding om manglende tilgang, aldri gjøremål
  ```

> [!NOTE]
> Gratisprosjekter i Supabase settes på pause etter en uke uten bruk. Fram til 26.12. blir listen brukt jevnlig, så det går fint. Etter jul kan prosjektet slettes eller vekkes igjen i dashbordet.
