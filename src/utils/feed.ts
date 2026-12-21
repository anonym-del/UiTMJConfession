import { categories, type Confession, type FeedQuery, type Reaction } from '../types/domain'
import type { CategoryRepository } from '../services/contracts'
export const totalReactions = (p: Confession) =>
  Object.values(p.counts).reduce((sum, n) => sum + n, 0)
export const toggleReaction = (old: Reaction | undefined, next: Reaction) =>
  old === next ? undefined : next
export function withReaction(p: Confession, choice?: Reaction) {
  if (!choice) return p
  return { ...p, counts: { ...p.counts, [choice]: p.counts[choice] + 1 } }
}
const popularity = (p: Confession) => totalReactions(p) + 2 * p.commentCount
const trending = (p: Confession, now: number) =>
  popularity(p) / Math.pow(2 + Math.max(0, now - p.createdAt) / 3600000, 0.85)
export function selectPosts(
  posts: Confession[],
  { category, sort, term }: FeedQuery,
  now = Date.now(),
) {
  const words = term.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const score = (p: Confession) =>
    sort === 'latest' ? p.createdAt : sort === 'top' ? popularity(p) : trending(p, now)
  return posts
    .filter((p) => {
      if (category && p.category !== category) return false
      const text = [p.title, p.body, p.author.name].join(' ').toLocaleLowerCase()
      return words.every((word) => text.includes(word))
    })
    .sort((a, b) => score(b) - score(a) || b.createdAt - a.createdAt)
}
export const categoryRepo: CategoryRepository = {
  summarize(posts, now) {
    return categories
      .map((id) => {
        const items = posts.filter((p) => p.category === id)
        const activity = Array.from({ length: 7 }, () => 0)
        for (const post of items) {
          const day = Math.floor((now - post.createdAt) / 86400000)
          if (day >= 0 && day < 7) activity[6 - day]! += popularity(post)
        }
        return { id, total: items.length, activity }
      })
      .sort((a, b) => b.total - a.total)
  },
}
