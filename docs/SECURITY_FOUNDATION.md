# Security foundation

## Current boundary

Stage 1 is a public-code demonstration with fictional content. There are no accounts, access-control decisions or moderator actions. The browser controls the displayed alias, validation, counts, timestamps and read flags. Anyone can change their own local copy. A nickname cannot guarantee untraceability.

## What this version stores

- The bundle contains invented posts, aliases, replies and announcements. The browser creates a fresh snapshot at load time.
- Submitted posts and comments stay in the current tab until a reload, reset or tab close. Report reasons and targets are validated in memory and produce simulated receipts. They never reach a moderator.
- The storage prefix is `uitmj.demo.v1.`. It covers appearance and privacy preferences, fixture bookmarks, reactions and notification read IDs. No stored value conveys identity or authority.
- Draft and search persistence require separate opt-ins. Only use fictional text. Saved drafts and up to five recent queries are plain text accessible to the browser profile and scripts on the same origin.
- Search terms can also appear in the route hash and browser history. Reset only removes this application's keys. It cannot clear history, clipboard contents, another tab's memory or hosting logs.
- A user may share a fixture URL through the native sharing UI or the clipboard. Local posts have no stable link. Sharing is disabled in a local file to avoid copying paths.
- The static host may receive request metadata. The application includes no runtime analytics, tracking pixels, external font requests or identity fields.

## Frontend controls

The editor and mock adapter validate a nonblank body of up to 1,000 characters, an optional title of up to 100 characters, a known category and warning, and acceptance of the guidelines. Grapheme counting falls back to Unicode code points when necessary. An additional size bound limits pathological input.

Comments require 1–400 characters and a parent in the same thread when replying. The repository checks report targets and reasons. Restored values are checked against expected types and allowlists.

React renders text through normal text nodes. A browser test submits literal markup and verifies that no HTML element appears. There is no arbitrary HTML renderer or administrator password. All Vite client variables are public. Keep database credentials, privileged keys and Turnstile secrets outside the frontend and its build output.

## Before real submissions

1. Establish anonymous sessions and derive ownership from verified server identity. Keep private identifiers out of public responses.
2. Enforce least-privilege grants and default-deny PostgreSQL Row Level Security. Test tables, views, functions and realtime subscriptions with unrelated users.
3. Revalidate fields and foreign keys on the server. Use server timestamps, atomic counters, unique actor and post constraints, and idempotent writes.
4. Verify Turnstile on the server. Apply quotas to posts, reports and comments. Return clear retry windows.
5. Restrict report access. Define moderator responsibilities, escalation, appeals and retention before inviting students.
6. Review hosting metadata, deletion procedures, response headers, dependencies, allowed origins and rollback. Document the remaining anonymity risks.

The demo provides no server-side enforcement, live moderation or compliance guarantee.
