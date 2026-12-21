# Tandem

A standard for building software with AI agents, by Santiago Pereira.

Live: https://santiagoapp.github.io/tandem/ · [Español](https://santiagoapp.github.io/tandem/es/) · [中文](https://santiagoapp.github.io/tandem/zh/)

Tandem has four parts, each interactive:

- **The cycle:** DevSecOps with AI in it, as ten stages with a security duty and a piece of evidence at every one.
- **The method:** how people, teams and agents work together. Roles, risk tiers, the watch over what is running, a manager agent that knows when to ask a person, and twenty-five rules to check a team against.
- **The reference product:** a small neobank run by five people and their agents.
- **The curriculum:** ten chapters and eighty lessons, each with diagrams or animations, an AI lab and a check.

Version 2.2. It was revised after field tests against real incidents and projects, and has not yet been used by a real team. The site lists its known weak points.

*Dedicated to my beloved Leidy and my son Joaquín.*

## Contributing

Comments, corrections and reports from real teams are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Questions go in [Discussions](https://github.com/santiagoapp/tandem/discussions).

## Licence

- Content (the standard, text, diagrams, lessons): [CC BY 4.0](LICENSE-CONTENT.md). Share and adapt it with credit.
- Code (the site's JavaScript, CSS and HTML): [MIT](LICENSE).

## Running it

Plain HTML, CSS and JavaScript with no build step. Open `index.html`, or serve the folder with any static server. Progress is stored in the browser's local storage.

- `method.js` the cycle and the method
- `agents.js` how agents are organised, and the weak points
- `fieldtests.js`, `live.js` the field tests
- `thread.js` the reference product and how lessons connect to it
- `content.js`, `ailabs.js`, `flaws.js`, `glossary.js` the curriculum
- `demos.js`, `visuals.js`, `algos.js`, `algos2.js` diagrams and animations
- `app.js`, `styles.css` routing, rendering and styles
