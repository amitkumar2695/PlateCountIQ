# PlateCountIQ UI-R9 verification

- Updated compiled UI JavaScript, feedback UI script, install script and service worker pass `node --check`.
- `node --test tests/cfu-ui.test.mjs`: tests cover feedback events, preferences, legal dialog, free access, legacy database identifier, app identity and offline asset paths.
- Existing analysis, display and counting worker files are byte-identical to the previous published release. No changes were made to scientific processing, report totals or saved record schemas.
- Files use paths relative to the deployment directory so the previous and new GitHub Pages paths both work. Service worker caches are isolated by scope; the app retains its existing database and backup schema.
- Tests use mocked DOM events and no biological specimens; they do not establish clinical or scientific accuracy.
