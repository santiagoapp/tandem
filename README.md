# Tandem

A standard for building software with AI agents, by Santiago Pereira.

*Dedicated to my beloved Leidy and my son Joaquín.*

The site is built with Next.js and next-intl and published at https://santiagoapp.github.io/tandem/ in [English](https://santiagoapp.github.io/tandem/en/), [Español](https://santiagoapp.github.io/tandem/es/) and [中文](https://santiagoapp.github.io/tandem/zh/).

It covers: its own scope and what it means to conform; the cycle (DevSecOps with AI in it); the method (how people, teams and agents work together); how agents are organised; running a project from start to retirement; budget and cost control; and estimating a project. A reference product (a small neobank run with agents), the field tests, the known weak points and a comparison with ten other methods are published with it. Version 2.3. No version has been used by a real team yet.

The curriculum that teaches the standard is a separate project, **The engineer's route**: https://github.com/santiagoapp/engineer-route

## How it is organised

```
app/[locale]/            pages: /<locale>/ and /<locale>/<page>/; old lesson addresses forward to the curriculum's site
components/              the sidebar, the position bar, and the view that starts the diagrams on the reader's device
lib/                     the runtime shared by the build and the browser
lib/curriculum/          an index of the curriculum's chapters and lessons, for links to it
i18n/                    languages and routing (next-intl)
messages/<locale>/       all text
  common.json            interface text, with named keys
  home.json              the overview's text
  scope.json, project.json, costs.json, compare.json   chapters written as structured text
  legacy-<file>.json     text taken out of the old code, with numbered keys
legacy/                  the standard's page and diagram code, one copy, reading its text from messages
scripts/catalogs.mjs     packs each language's text into one file for the browser (runs before every build)
scripts/check-messages.mjs  lists missing or untranslated texts
```

## Changing text

- **Interface text:** edit `messages/<locale>/common.json`.
- **Scope, Running a project, Budget and cost control, Other methods:** edit `messages/<locale>/<chapter>.json`. Keys and structure must match across languages.
- **The method, agents, estimator and field tests:** edit the value in `messages/<locale>/legacy-<file>.json`. Search for the sentence; the keys are numbers.
- Run `npm run check` to see which languages are missing a text.

Code, prompts, command lines and the name Tandem stay in English in every language.

The pages are pre-built as HTML. The diagrams, saved progress and search run from the same code in the browser. This is a first stage: the old code is wrapped, not yet rewritten as components.

## Running it

```
npm install
npm run dev      # http://localhost:3000/tandem/en/
npm run build    # static site in out/
```

A push to `main` builds and publishes the site through GitHub Actions.

```
npm run check    # which languages are missing a text
```

## Licence

- Content (the standard, text, diagrams, lessons): [CC BY 4.0](LICENSE-CONTENT.md).
- Code: [MIT](LICENSE).

See [CONTRIBUTING.md](CONTRIBUTING.md).
