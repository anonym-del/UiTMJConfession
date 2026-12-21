# Architecture

## Runtime

Vite compiles a static React and strict TypeScript application. The entry module loads the variable Latin font and local styles. App creates a hash router and passes a CommunityRepository to AppProvider. The shell persists across routes. Home is eager and the other seven views use dynamic imports with Suspense. Saved uses the profile module.

| Route                     | Module             | Responsibility                                                |
| ------------------------- | ------------------ | ------------------------------------------------------------- |
| `#/`                      | Home, Feed         | Welcome, filters, ranking and progressive rendering           |
| `#/explore`               | Explore, SearchBox | Categories, featured threads, recent searches and results     |
| `#/create`                | Create             | Validation, draft, preview, navigation guard and confirmation |
| `#/post/:id`              | Detail, Thread     | Post, warning gate, comments, replies and related posts       |
| `#/notifications`         | Notifications      | Simulated activity and read state                             |
| `#/profile` and `#/saved` | Profile            | Alias, demo activity, preferences and saved items             |
| `#/settings`              | Settings           | Appearance, language, notification and storage controls       |
| `#/guidelines`            | Guidelines         | Conduct and simulated reporting guidance                      |

## Data flow

1. The composition point in `src/App.tsx` chooses the adapter and reads bounded demo flags.
2. The provider loads a snapshot with an AbortSignal. React Strict Mode cleanup cancels obsolete reads. Comments load on demand when a thread is mounted.
3. Views consume typed state from `src/contexts/useApp.ts`. Feed selection and scoring are pure functions. The initial list renders six stories and each action adds six.
4. User reactions are held separately from the starting counts. Changes render immediately. Per-item write queues keep rapid toggles ordered and restore the last confirmed value if the final operation fails. New posts and replies wait for simulated acknowledgement.
5. The storage adapter checks incoming data shapes and uses a versioned prefix. Transient post IDs are excluded from persistent bookmarks and reactions. Language changes update the document language and typed dictionary lookup immediately.

## Contracts

`src/types/domain.ts` defines the domain interfaces, allowed categories, reaction values, warnings and report reasons. `src/services/contracts.ts` defines confession, comment, engagement and moderation repositories, a preferences store and a category summary contract. The composite CommunityRepository exposes load, create, comments, comment, bookmark, react, markRead and report. ServiceError reserves invalid, unavailable, moderated and rateLimited outcomes, including an optional retry interval. The UI currently shows general failure messages for most writes.

`src/repositories/mock.ts` keeps posts and discussions in memory. `src/mocks/fixtures.ts` builds a reproducible snapshot from a clock and a fixed persona seed. The 72 stories are authored separately. Generated dialogue may recur across threads. The server clock, actor and count authority must move to the backend in a future adapter.

## Discovery

- Latest sorts by the post timestamp. Top adds reactions to twice the comment count. Trending divides that score by the age in hours plus two, raised to 0.85.
- Category ranks use total posts. The small charts sum engagement by the day the post was created across the past seven days. They do not track when individual reactions happened.
- Search suggestions debounce for 240 ms. Submitted terms are capped at 80 characters. All query words must match somewhere in the title, text or nickname. A category constraint is applied alongside the term.
- Only six items render initially, but the demo downloads the full snapshot. Network pagination and server-side search are future work.

## Scaling boundary

The target of roughly 1,000 monthly users guides the design. No live service capacity was measured. For Stage 2, build a Supabase adapter behind the existing contracts, extend snapshot loading with cursor pages, move scoring and ownership into trusted queries, and reconcile optimistic actions against server responses. Keep secrets, moderation decisions and rate limits outside the static build. The card and page components can retain their domain models.
