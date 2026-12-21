import { demoUser, fixtures, thread } from '../mocks/fixtures'
import { ServiceError, type CommunityRepository } from '../services/contracts'
import { reactions, reasons, type Comment, type Confession } from '../types/domain'
import { validComment, validateDraft } from '../utils/validation'

export type Mode = 'normal' | 'empty' | 'error' | 'write-error'
export interface MockOptions {
  latency: number
  mode: Mode
  now?: number
}
export function configuration(query: string): MockOptions {
  const flags = new URLSearchParams(query)
  const mode = flags.get('demo') || import.meta.env.VITE_MOCK_MODE
  const latency = Number(flags.get('latency') ?? import.meta.env.VITE_MOCK_LATENCY ?? 260)
  return {
    latency: Number.isFinite(latency) ? Math.min(5000, Math.max(0, latency)) : 260,
    mode: mode === 'error' || mode === 'empty' || mode === 'write-error' ? mode : 'normal',
  }
}
export function mockRepository({
  latency,
  mode,
  now = Date.now(),
}: MockOptions): CommunityRepository {
  const initial = fixtures(now)
  const records = new Map(initial.posts.map((p) => [p.id, p]))
  const replies = new Map<string, Comment[]>()
  let seq = 0
  let first = true
  async function wait(signal?: AbortSignal) {
    await new Promise<void>((resolve) => setTimeout(resolve, latency))
    if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError')
    if (!signal && mode === 'write-error') throw new ServiceError('unavailable')
  }
  function check(id: string) {
    const p = records.get(id)
    if (!p) throw new ServiceError('invalid')
    return p
  }
  function discussion(id: string) {
    const p = check(id)
    if (!replies.has(id)) replies.set(id, thread(p, now))
    return replies.get(id)!
  }
  return {
    async load(signal) {
      await wait(signal)
      if (first) {
        first = false
        if (mode === 'error') throw new ServiceError('unavailable')
        if (mode === 'empty') return { ...initial, posts: [], notifications: [] }
      }
      return { ...initial, posts: Array.from(records.values()) }
    },
    async create(input) {
      if (Object.keys(validateDraft(input, input.acknowledged)).length)
        throw new ServiceError('invalid')
      await wait()
      const post: Confession = {
        id: 'local-' + ++seq,
        category: input.category,
        warning: input.warning,
        title: input.title.trim(),
        body: input.body.trim(),
        author: demoUser,
        createdAt: Date.now(),
        counts: { loveIt: 0, laugh: 0, sad: 0, shocked: 0, relatable: 0 },
        commentCount: 0,
      }
      records.set(post.id, post)
      return post
    },
    async comments(id, signal) {
      await wait(signal)
      return [...discussion(id)]
    },
    async comment(postId, body, parentId) {
      const list = discussion(postId)
      if (!validComment(body) || (parentId && !list.some((c) => c.id === parentId)))
        throw new ServiceError('invalid')
      await wait()
      const item = {
        id: 'reply-' + ++seq,
        postId,
        body: body.trim(),
        parentId,
        author: demoUser,
        createdAt: Date.now(),
      }
      list.push(item)
      return item
    },
    async report(data) {
      check(data.postId)
      if (
        !reasons.includes(data.reason) ||
        (data.commentId && !discussion(data.postId).some((c) => c.id === data.commentId))
      )
        throw new ServiceError('invalid')
      await wait()
      return { status: 'simulated', reference: 'demo-' + ++seq }
    },
    async react({ postId, value }) {
      check(postId)
      if (value && !reactions.includes(value)) throw new ServiceError('invalid')
      await wait()
    },
    async bookmark({ postId }) {
      check(postId)
      await wait()
    },
    async markRead(ids) {
      if (ids.some((id) => !initial.notifications.some((a) => a.id === id)))
        throw new ServiceError('invalid')
      await wait()
    },
  }
}
