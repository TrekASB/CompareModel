# CompareModel

Static Trimble Connect 3D viewer extension. Start locally with `node dev-server.mjs`; run core tests with `node test.mjs` and open `/tests.html` in a browser for DOM adapter tests. No build step is required for GitHub Pages.

- `tc.js`: read-only Connect workspace and revision downloads.
- `revisions.js`, `format-adapters.js`, `xml.js`, `landxml.js`: format dispatch and comparison.
- `app.js`, `view-modes.js`, `native-views.js`: result UI and 3D modes, visually derived from ModelCompare.
- `manifest.json`: target GitHub Pages deployment. Do not commit tokens, real project data, or signed download URLs.

Keep binary equality separate from geometry differences. Generic XML is not a 3D format. Validate installation and native previews with known revisions in a real Connect project before a rollout.
