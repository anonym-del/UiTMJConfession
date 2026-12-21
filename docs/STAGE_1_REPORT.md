# Stage 1 review

**UiTMJConfession** is ready for review on [stage-1/frontend](https://github.com/anonym-del/UiTMJConfession/tree/stage-1/frontend). The repository began with one heading in README.md. The heading and original commit remain intact. The work is isolated from main. There is no public deployment.

The site is an independent UiTM Johor student project. It starts in Bahasa Melayu with dark appearance. The interface can switch to English and light appearance without a reload. All identities, stories, initial reactions, discussions and alerts are fictional. The frontend has no live authentication or moderation.

## Screens and features

Each view links to a capture of the working app. See also the [mobile feed](screenshots/mobile.webp) and [light theme in English](screenshots/light.webp).

- [Home](screenshots/home.webp) includes a campus illustration, search suggestions, category filtering, three rankings, progressive loading and recovery states.
- [Explore](screenshots/explore.webp) shows all categories, featured threads, recent searches and filtered results.
- [Create](screenshots/create.webp) supports a title, a 1,000-character body, warnings, autosave, preview, consent, navigation protection and confirmation.
- [Detail](screenshots/detail.webp) includes a full post, five reaction types, nested replies, related stories, sharing and simulated reports.
- [Notifications](screenshots/notifications.webp) has six seeded alerts across four types, read state and mark-all.
- [Profile](screenshots/profile.webp) shows a generated persona, activity counts, history, privacy options and [bookmarks](screenshots/saved.webp).
- [Guidelines](screenshots/guidelines.webp) covers eight conduct topics, anonymity limits and how to report.
- [Settings](screenshots/settings.webp) offers language, appearance, motion, feed density, activity display, local storage choices and reset.

## Architecture and change inventory

The React frontend uses strict TypeScript, Vite, Tailwind, Motion, Lucide and hash routing. A provider connects the views to typed services and an in-memory repository. The 72 fictional stories span all 12 categories. For the adapter and data lifecycle see [architecture](ARCHITECTURE.md).

- Expanded the existing README with setup, shortcuts, verification and deployment guidance.
- Added the package manifest and lockfile, TypeScript, Vite, ESLint and Prettier configuration, ignore files, the public environment example and the HTML entry document.
- Added `public/`, `src/assets/`, `src/styles/` and `src/constants/` for the visual identity, illustrations, design tokens and layouts.
- Added `src/App.tsx`, `src/main.tsx`, components, pages and features for the shell, views, controls and interactions.
- Added contexts, hooks, translations, domain types, services, repositories, mock fixtures and utilities for state management, validation and ranking.
- Added unit and interface tests in `src/tests/`, browser and artifact scripts in `scripts/`, and the gated Pages workflow in `.github/workflows/pages.yml`.
- Added the implementation plan, architecture, design system, security, QA, handoff and review documents, plus eleven optimized screenshots in `docs/`.

## Evidence and deployment status

The [test report](TEST_REPORT.md) records 22 passing Vitest tests, interaction scenarios at five widths, 90 layout checks and 36 automated accessibility scans. Median local mobile Lighthouse results were 99 performance and 100 for accessibility, best practices and SEO. These are laboratory measurements of the static home route.

The workflow verifies the build, prepares a Pages artifact and provides a separate review archive with HTML and screenshots. A normal push cannot release the site. Deployment requires a separate manual dispatch on main with publication explicitly selected. No hosting settings were changed.

## Git history

The review branch uses the original main commit as its ancestor. The [branch history](https://github.com/anonym-del/UiTMJConfession/commits/stage-1/frontend/) includes the final evidence commit and any subsequent verification fixes.

- `4c57f47` — original repository
- `f28c2a6` — implementation plan and tooling
- `f63dc29` — frontend, localization and demo services
- `a75c50b` — automated tests and browser coverage
- `550ee33` — gated Pages workflow
- `1e5031a` — setup, architecture, design and screenshots
- `ea16de6` — isolate CSS generation from unrelated documentation
- `487f3bc` — privacy boundary, known issues and handoff
- `be93e25` — CI browser coverage and offline review packaging

## Completion checklist

- [x] Inspect the original repository and preserve its history.
- [x] Define the architecture and establish strict tooling.
- [x] Implement the design system, mobile navigation, tablet rail and desktop panels.
- [x] Build eight core screens and Saved, both themes, both languages and motion preferences.
- [x] Connect the mock repository and local interactions.
- [x] Test validation, privacy controls, recovery behavior, layouts and asset paths.
- [x] Prepare static delivery and restrict publication to manual approval.
- [x] Document measured results, security limits, known issues and prerequisites.

## Release boundary

Submitted stories and comments are session-only. No reports reach moderators. Names are pseudonyms and local storage is readable on the device. A real deployment would need an approved privacy and moderation model, anonymous sessions, restricted database access, server validation, anti-abuse controls, realtime authorization and capacity testing. The 1,000 monthly user target has not been load-tested.

See the [security notes](SECURITY_FOUNDATION.md), [known issues](KNOWN_ISSUES.md), [roadmap](ROADMAP.md) and [Stage 2 handoff](STAGE_2_HANDOFF.md). No Stage 2 work has started.
