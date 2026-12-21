# Stage 1 implementation plan

1.1 · Inspected the remote and clone. Only main at 4c57f47 with a one-line README. Preserve the heading and commit ancestry. Work on stage-1/frontend.

1.2 · Use strict domain contracts between a React provider and a replaceable async demo repository. Keep user text in memory by default. Make local draft recovery an explicit choice. Treat demo counts, reports and identity as fiction. Use a hash router and an absolute Vite repository base to avoid deep-link 404s. Avoid a dependency on remote fonts and private keys.

1.3–1.5 · Initialize the locked toolchain, global visual tokens, original mascot, mobile navigation, tablet rail and desktop layout.
1.6–1.8 · Build the eight core views and reusable controls, add the deterministic fixtures and async service, then wire the interactive flows with failure recovery.
1.9–1.11 · Complete the Malay and English interface, accessible keyboard/touch states, storage and validation boundaries, route splitting and asset optimization.
1.12 · Exercise logic with Vitest and inspect production pages at 360, 390, 768, 1024 and 1440 CSS pixels. Record measurements separately from targets.
1.13–1.14 · Prepare gated Pages deployment, document the system and limitations, validate fresh installation and commit. Check push permission without touching main.

## Risks to check

- Client-side drafts and recent queries can include identifying details. Provide memory-only use, explicit local controls, warnings and reset.
- A static host cannot authenticate users, enforce moderation, or deliver reports. Never imply otherwise.
- Preserve browser Back and hash URLs in the composer. Avoid mobile keyboard overlap and focus loss in dialogs.
- The workspace needs its trusted CA bundle for Git. Do not disable verification. GitHub write credentials may be unavailable.
