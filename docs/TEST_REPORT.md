# Stage 1 test report

**Review date** — 22 December 2026, Malaysia time. Testing used fictional submissions and a production build served at the repository base path.

## Results

- A fresh npm install from the lockfile, Prettier, ESLint with zero warnings allowed, strict TypeScript checks and Vite production compilation passed.
- Vitest 4.1.12 passed 22 tests in two suites.
- The static path checker verified six generated HTML and CSS asset references under `/UiTMJConfession/`.
- A complete Chromium interaction run passed at each requested width. Error, empty and rejected write scenarios also passed.
- Ninety route, viewport and theme combinations passed the document width and layout checks.
- Thirty-six axe-core 4.14.1 scans returned no violations of the selected rules. The completed suite recorded no uncaught page errors, console error messages or HTTP error responses.
- actionlint 1.7.12 passed for the Pages workflow. [GitHub Actions run 50884271988](https://github.com/anonym-del/UiTMJConfession/actions/runs/50884271988) built the app and uploaded the Pages artifact. Publication was skipped.

The local toolchain included Node.js 24.24.0, npm 11.21.3, Vite 7.3.8 and headless Chromium 158.0.8127.0. The full browser suite ran before a final change excluding Markdown files from Tailwind class scanning. The review workflow repeats the browser checks after that change.

## What was tested

The unit and component suites cover field validation, acknowledgement, grapheme counting, category and keyword matches, ranking, rapid reactions, rollback, saved items, draft recovery, safe handling of stored data, theme, language, debounce, fixtures, retry, reply integrity and aborted reads.

Playwright checks nine routes, including Saved, in Malay with the dark theme and English with the light theme. Each combination runs across five CSS viewports. The automated checks compare document and body scroll widths with the viewport and confirm that the hero stays in its column.

Screenshots were inspected visually at each size.

- **360 × 800** — Banner, card controls, category strip and bottom navigation.
- **390 × 844** — Floating pen, form width, profile menu and replies.
- **768 × 1,024** — Tablet navigation rail and expanded feed.
- **1,024 × 920** — Three columns and banner clearance from the discovery panel.
- **1,440 × 1,010** — Full navigation, search, discovery charts and card spacing.

The interaction scenario covers loading more, expanding content, filtering, sorting, reaction changes, reloading a bookmark, copying a URL, Escape, reporting, comments, nested replies, search, validation, clipping, the leave dialog, draft recovery, preview, plain-text rendering, post confirmation, read state, appearance, compact mode, offline status and reset.

Axe scans target the initial states at 360 and 1,440 px for both language and theme pairs. The selected tags include WCAG 2 A/AA, 2.1 A/AA, 2.2 AA and best practices. This does not establish full WCAG conformance. Physical devices, assistive technology, Safari, Firefox and the operating system's native share sheet remain unverified.

## Lighthouse

Three independent Lighthouse 13.9.1 runs used the simulated mobile preset, a fresh Chromium process and the local Vite preview of the home feed. They measured the code-split static build after documentation was excluded from class scanning. The app used its default mock latency.

- **Performance** scored 98, 99 and 99. Median 99, target 90 or higher.
- **Accessibility** scored 100 in each run. Target 95 or higher.
- **Best practices** scored 100 in each run. Target 95 or higher.
- **SEO** scored 100 in each run. Target 90 or higher.
- **First contentful paint** measured 759, 759 and 761 ms. Median 759 ms.
- **Largest contentful paint** measured 1,734, 1,734 and 1,811 ms. Median 1,734 ms.
- **Total blocking time** measured 159, 100 and 77 ms. Median 100 ms.
- **Cumulative layout shift** measured 0, 0.00035 and 0. Median 0.

Each run reported 329,164 bytes transferred. Vite reported approximately 157.2 kB of compressed initial JavaScript and 9.83 kB of compressed CSS. Lighthouse identified opportunities in initial JavaScript usage and image sizing. Public network variability, production service latency and capacity at 1,000 monthly users were outside these tests.

## Reproduce

From a clean checkout use the commands in the [README](../README.md). Set `CHROMIUM_PATH` to a Chromium executable before the browser tests. Set `SCREENSHOTS=1` to capture 42 PNGs across nine routes. The home feed has screenshots for all widths in both themes. Each additional view has desktop and mobile screenshots in both themes.

```sh
npm ci
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
node scripts/verify-pages.mjs
npm run test:browser -- --flows-only
npm run test:browser -- --matrix-only
```

For performance measurements, start the preview server and run Lighthouse on its base URL three times using mobile simulation and the four scored categories. The standalone HTML review copy bundles modules and should be measured separately.

## Defects corrected

The first responsive pass revealed an oversized hero, overflowing tooltip boxes and a floating action covering text. Constraining the banner, limiting tooltip rendering and raising the pen above the centre of the navigation bar resolved these issues. Other fixes covered accessible names, quick repeated taps, reset navigation with URL flags, SVG paint references in the asset checker and a formatting check on the original README.
