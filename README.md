# UiTMJConfession

**Speak Freely. Stay Anonymous.**

An independent student frontend demo for the UiTM Johor community. It has no institutional affiliation. All people, stories, comments, counts and alerts in the starting feed are fictional. Use invented text only. No post or report reaches another person.

![The Malay home feed at desktop width](docs/screenshots/home.webp)

[Mobile view](docs/screenshots/mobile.webp) · [Light appearance](docs/screenshots/light.webp) · [Stage 1 report](docs/STAGE_1_REPORT.md) · [Testing evidence](docs/TEST_REPORT.md)

## Review without a development server

Open the [workflow runs](https://github.com/anonym-del/UiTMJConfession/actions/workflows/pages.yml) and choose a successful run for the review branch. Download **UiTMJConfession-Review** from Artifacts, unzip the archive and open `UiTMJConfession_Demo.html` in a browser. The archive also contains the browser screenshots. GitHub may require sign-in for artifact downloads.

To regenerate the offline copy locally after installing dependencies, set `CHROMIUM_PATH` and run `node scripts/export-demo.mjs`. The script generates a self-contained file in `test-results/` and checks the feed and editor offline. File-based sharing is disabled. The normal Vite production output retains route splitting.

## Start locally

Use Node.js 24 and npm. The lockfile is committed. No accounts, API keys or environment file are needed.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints, including `/UiTMJConfession/`. Start with **Tulis luahan** to open the editor. Try the smile button for all five reactions, or open a post to reply. Select **Tetapan** in the sidebar or the avatar menu to switch between Malay and English. The stories keep their original wording.

| Keyboard | Action                                 |
| -------- | -------------------------------------- |
| `/`      | Focus search                           |
| `N`      | Start a confession                     |
| `?`      | List shortcuts                         |
| `Esc`    | Dismiss a dialog or search suggestions |

## What stays on this device

- New confessions and comments live in this tab until reload. The account is a generated demo identity.
- Settings, bookmarks and reactions for sample stories, and read flags can survive reloads.
- The draft and five recent queries stay in memory unless you opt into device storage for each. Anyone using the same browser profile could read those copies. Search terms can also appear in browser history.
- **Settings → Device privacy → Reset demo** removes this app’s saved keys and starts a fresh demo. Use the browser’s own controls to clear browsing history.
- Reports return a simulated acknowledgement. Device notifications, server authentication and live moderation are unavailable.

## Quality checks

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
node scripts/verify-pages.mjs
npm run preview
```

Run the optional browser suite after building. Use a Chromium executable installed on your machine.

```sh
CHROMIUM_PATH=/usr/bin/chromium SCREENSHOTS=1 npm run test:browser
```

Override the example executable path if needed. Screenshots go to the ignored `test-results/` directory. The runner starts and closes its own preview server. See [test instructions](docs/TEST_REPORT.md) for the two subsets.

## Simulate the network

Add a query **before** the hash, e.g. `/UiTMJConfession/?demo=error#/explore`. The browser controls affect this demonstration only.

| Parameter           | Result                                                       |
| ------------------- | ------------------------------------------------------------ |
| `?latency=1500`     | Slower requests, bounded to 0–5,000 ms. Default 260 ms.      |
| `?demo=empty`       | Empty first load. Reload demo data using the in-page button. |
| `?demo=error`       | First load fails. Retry returns the fixture set.             |
| `?demo=write-error` | Simulated write failures, including optimistic rollback.     |

For build-wide defaults, copy `.env.example` to the ignored `.env.local`. Only public demo flags belong there. Restart Vite after changes.

## Static delivery

The production output is `dist/`. Vite uses `/UiTMJConfession/` and React Router uses hash URLs such as `/UiTMJConfession/#/post/demo-1`. The web host only receives the application path. A static HTTP server is sufficient.

[The workflow](.github/workflows/pages.yml) runs quality checks on pull requests to main and on pushes to main or the review branch. Pushes and manual runs package a Pages artifact. Deployment requires a manual dispatch on main with **publish_demo** explicitly enabled. A push alone cannot publish the site.

For a separately approved demo deployment, merge the reviewed workflow into main, enable Actions, select GitHub Actions in **Settings → Pages**, review the **github-pages** environment and repository permissions, then run the workflow on main with that input enabled. The publishing job requests Pages write and OIDC token permissions. There was no request to enable or run publishing during Stage 1. A real community launch requires the [security work](docs/SECURITY_FOUNDATION.md) and a separate decision.

## Project notes

- [Implementation plan](docs/IMPLEMENTATION_PLAN.md) and [architecture](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md) and [known issues](docs/KNOWN_ISSUES.md)
- [Roadmap](docs/ROADMAP.md) and [Stage 2 handoff](docs/STAGE_2_HANDOFF.md)
