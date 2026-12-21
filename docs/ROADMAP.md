# Roadmap

## Stage 1 review

Review the student language, fictional identities, warnings, interaction density, narrow-screen controls and reset behavior. This milestone ends with a static demonstration. Publishing is a separate decision.

## Proposed Stage 2

1. Agree on allowed content, reporting operations, community ownership, privacy, retention and deletion.
2. Provision an isolated development project only after approval. Define migrations, foreign keys, anonymous sessions, restricted public projections and access policies.
3. Test all operations with unrelated actors. Add server-side validation, quotas and Turnstile verification before enabling submissions.
4. Implement a Supabase adapter with cursor pagination, stable identifiers, write reconciliation and authorized subscriptions. Keep fixtures isolated from live data.
5. Run abuse, privacy, reliability and accessibility reviews. Verify incident handling before a pilot.

## Before a pilot

Measure concurrent peak usage, database query plans, notification fan-out and transferred bytes on representative student devices. Establish monitoring, data deletion procedures, a moderation rota and rollback. Compare measurements with the audience target and budget before expanding access.
