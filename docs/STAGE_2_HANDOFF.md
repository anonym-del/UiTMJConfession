# Stage 2 handoff

Planning material only. Stage 2 has not started. No database, credentials, live user accounts or production channels were created.

## Decisions for the owner

- Who is responsible for reviewing reports, handling threats and removing identifying details?
- Should an alias persist across stories or rotate per thread? What retention periods apply to posts, reports, logs and inactive sessions?
- Who may read stories? How should deletion requests work after loss of an anonymous device session?
- Which submission limits, response deadlines and escalation routes can the student team support?

## Integration points

- Select a development adapter in `src/App.tsx` and keep the mock available for regression tests.
- In `src/types/domain.ts`, separate private actor IDs from public aliases. Model server-provided cursors, moderation state and authoritative timestamps.
- Implement the CommunityRepository interfaces in `src/services/contracts.ts`. Introduce paged reads and an explicit subscription lifecycle.
- Reconcile canonical counts in `src/contexts/AppProvider.tsx`. Translate server rejection and retry information into user feedback.
- Review `src/services/local.ts` before retaining any user data. Never import a fixture key as an authenticated identity.
- Match server-side limits and Unicode rules to `src/utils/validation.ts`.
- Add stable ordering, paging, deletion placeholders and accessible updates to `src/features/Thread.tsx`.

## Acceptance before collecting real content

1. Approve a privacy notice, data map, retention schedule, moderator procedures and incident response plan.
2. Test migrations and recovery in a development environment.
3. Verify Supabase anonymous authentication, server-derived ownership and RLS denial across unrelated actors for every read, mutation and realtime subscription.
4. Verify server-side Turnstile and quotas. Exercise duplicate submissions, expired sessions, rejected content, reconnects and retries.
5. Confirm that public projections and built assets exclude private actor details and server credentials.
6. Re-run the browser and unit suites, add adapter contract tests and measure representative phones. Obtain a separate release decision before any public service.
