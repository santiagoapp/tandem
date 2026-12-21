# Tandem

A standard for building software with AI agents, by Santiago Pereira.

*Dedicated to my beloved Leidy and my son Joaquín.*

This branch is the new version of the site, built with Next.js and next-intl. It is a preview: the current site is on the `main` branch at https://santiagoapp.github.io/tandem/ and stays live until this one covers everything.

- Preview: https://santiagoapp.github.io/tandem/next/en/ · [Español](https://santiagoapp.github.io/tandem/next/es/) · [中文](https://santiagoapp.github.io/tandem/next/zh/)

## What has moved

| Part | Status |
|---|---|
| The method, Agents at work, Estimate a project, Field tests | Moved. One copy of the code, text in `messages/` per language |
| Overview | A short version |
| The curriculum (ten chapters, eighty lessons), the core path, the glossary | Not moved. Links open the current site |

## How it is organised

```
app/[locale]/            pages: /en, /es, /zh and /<locale>/<page>
components/              sidebar, position bar, and the wrapper that starts the diagrams
i18n/                    languages and routing (next-intl)
messages/<locale>/       all text
  common.json            interface text, with named keys
  legacy-<file>.json     text taken out of the old code, with numbered keys
legacy/                  GENERATED: the old diagram and page code, one copy, reading its text from messages
legacy-src/<locale>/     the old per-language files the generator reads
legacy-rest/             the parts of the old site that have not moved yet
scripts/extract.mjs      regenerates legacy/ and messages/*/legacy-*.json from legacy-src/
scripts/verify.mjs       proves the generated code renders exactly what each old language file rendered
scripts/check-messages.mjs  lists missing or untranslated texts
```

## Changing text

- **Interface text:** edit `messages/<locale>/common.json`.
- **Text of the standard's pages:** edit the value in `messages/<locale>/legacy-<file>.json`. Search for the sentence; the keys are numbers.
- Run `npm run check` to see which languages are missing a text.

Code, prompts, command lines and the name Tandem stay in English in every language.

Do not run `npm run extract` after editing the catalogues by hand: it rebuilds them from `legacy-src/` and would overwrite your edits. It exists to bring more of the old site across.

## Running it

```
npm install
npm run dev      # http://localhost:3000/tandem/next/en/
npm run build    # static site in out/
```

## Licence

- Content (the standard, text, diagrams, lessons): [CC BY 4.0](LICENSE-CONTENT.md).
- Code: [MIT](LICENSE).

See [CONTRIBUTING.md](CONTRIBUTING.md).
