import { describe, it, expect } from 'vitest'
import { fixtures, thread, generatePersona } from '../mocks/fixtures'
import {
  selectPosts,
  toggleReaction,
  withReaction,
  totalReactions,
  categoryRepo,
} from '../utils/feed'
import { blankDraft, clipText, textLength, validateDraft, validComment } from '../utils/validation'
import { categories, type Draft, type Confession } from '../types/domain'
import { mockRepository, configuration } from '../repositories/mock'
import { clearLocal, readDraft, readHistory, readIds, put, preferences } from '../services/local'
const now = 1800000000000
const seed = fixtures(now)
const valid: Draft = { ...blankDraft, body: 'Cerita rekaan', category: 'general' }
const sample = seed.posts[0]!
describe('composer validation', () => {
  it('requires a nonblank confession, a known category and acknowledgement', () => {
    expect(Object.keys(validateDraft({ ...blankDraft, body: '    ' }, false)).sort()).toEqual([
      'agree',
      'body',
      'category',
    ])
    expect(validateDraft({ ...valid, category: 'bad' } as unknown as Draft, true)).toHaveProperty(
      'category',
    )
  })
  it('accepts an optional title and exactly 1,000 characters', () => {
    expect(validateDraft({ ...valid, body: 'x'.repeat(1000) }, true)).toEqual({})
    expect(
      validateDraft({ ...valid, body: 'x'.repeat(1001), title: 'x'.repeat(101) }, true),
    ).toMatchObject({ title: 'badTitle', body: 'badBody' })
  })
  it('counts a combined emoji as a character and clips on grapheme boundaries', () => {
    expect(textLength('🏳️‍🌈🇲🇾a')).toBe(3)
    expect(clipText('a'.repeat(999) + '🇲🇾b', 1000)).toBe('a'.repeat(999) + '🇲🇾')
  })
  it('limits comments and rejects whitespace', () => {
    expect(validComment(' ')).toBe(false)
    expect(validComment('x'.repeat(400))).toBe(true)
    expect(validComment('x'.repeat(401))).toBe(false)
  })
})
describe('demo fixtures and feed', () => {
  it('uses all categories and distinct stories with stable IDs and a nested thread', () => {
    expect(seed.posts.length).toBeGreaterThanOrEqual(60)
    expect(new Set(seed.posts.map((p) => p.body)).size).toBe(seed.posts.length)
    expect(new Set(seed.posts.map((p) => p.category))).toEqual(new Set(categories))
    expect(seed).toEqual(fixtures(now))
    expect(generatePersona(42)).not.toEqual(generatePersona(25))
    const comments = thread(sample, now)
    expect(comments[2]!.parentId).toBe(comments[1]!.id)
  })
  it('filters by category and totals match', () => {
    const list = selectPosts(seed.posts, { sort: 'latest', term: '', category: 'campus' })
    expect(list.every((p) => p.category === 'campus')).toBe(true)
    expect(list.length).toBe(
      categoryRepo.summarize(seed.posts, now).find((c) => c.id === 'campus')?.total,
    )
  })
  it('combines case-insensitive word search across title, name and body', () => {
    const matches = selectPosts(seed.posts, {
      category: 'love',
      term: '  OYen    PERPUSTAKAAN  HoOdie ',
      sort: 'trending',
    })
    expect(matches.map((m) => m.id)).toEqual(['demo-1'])
    expect(selectPosts(seed.posts, { sort: 'latest', category: '', term: 'xzznothing' })).toEqual(
      [],
    )
  })
  it('sorts by recency, age-weighted popularity or total engagement without mutating input', () => {
    const make = (id: string, age: number, count: number): Confession => ({
      ...sample,
      id,
      createdAt: now - age * 3600000,
      commentCount: 0,
      counts: { ...sample.counts, loveIt: count },
    })
    const items = [make('popular', 90, 300), make('recent', 0, 1), make('rising', 1, 130)]
    const first = (sort: 'top' | 'trending' | 'latest') =>
      selectPosts(items, { sort, term: '', category: '' }, now)[0]!.id
    expect([first('latest'), first('trending'), first('top')]).toEqual([
      'recent',
      'rising',
      'popular',
    ])
    expect(items[0]!.id).toBe('popular')
  })
  it('allows one reaction, replacement and cancellation without count drift', () => {
    expect(toggleReaction(undefined, 'shocked')).toBe('shocked')
    expect(toggleReaction('laugh', 'relatable')).toBe('relatable')
    expect(toggleReaction('sad', 'sad')).toBeUndefined()
    expect(totalReactions(withReaction(sample, 'laugh'))).toEqual(totalReactions(sample) + 1)
    expect(withReaction(sample, undefined)).toBe(sample)
  })
})
describe('device data', () => {
  it('recovers opt-in drafts only and ignores corrupted input', () => {
    put('draft', valid)
    expect(readDraft(false)).toEqual(blankDraft)
    expect(readDraft(true)).toEqual(valid)
    put('draft', { ...valid, body: 123 })
    expect(readDraft(true)).toEqual(blankDraft)
  })
  it('restores only fixture bookmarks and recent strings', () => {
    put('bookmarks', ['demo-4', 'local-2', '__proto__', 3])
    expect(readIds('bookmarks')).toEqual(['demo-4'])
    put('history', ['kata', 'kata', null, {}])
    expect(readHistory(true)).toEqual(['kata'])
    expect(readHistory(false)).toEqual([])
  })
  it('preserves other apps during reset and validates settings', () => {
    localStorage.setItem('other', 'ok')
    put('prefs', { language: 'unknown', theme: 'light', compact: 'true' })
    expect(preferences.read()).toMatchObject({ language: 'ms', theme: 'light', compact: false })
    clearLocal()
    expect(localStorage.getItem('other')).toBe('ok')
    expect(preferences.read().theme).toBe('dark')
  })
})
describe('async repository', () => {
  const signal = new AbortController().signal
  it('bounds public demo configuration', () => {
    expect(configuration('?latency=999999&demo=invalid')).toEqual({ latency: 5000, mode: 'normal' })
  })
  it('allows retry after simulated read error or empty result', async () => {
    const repo = mockRepository({ latency: 0, mode: 'error' })
    await expect(repo.load(signal)).rejects.toThrow()
    expect((await repo.load(signal)).posts.length).toBeGreaterThan(0)
    const empty = mockRepository({ latency: 0, mode: 'empty' })
    expect((await empty.load(signal)).posts).toEqual([])
    expect((await empty.load(signal)).posts.length).toBeGreaterThan(0)
  })
  it('prevents cross-thread replies, returns a simulation receipt and supports cancellation', async () => {
    const repo = mockRepository({ latency: 0, mode: 'normal' })
    await expect(repo.comment('demo-2', 'Reply', 'demo-1-c1')).rejects.toThrow()
    expect((await repo.report({ postId: sample.id, reason: 'spam' })).status).toBe('simulated')
    const abort = new AbortController()
    abort.abort()
    await expect(repo.load(abort.signal)).rejects.toMatchObject({ name: 'AbortError' })
  })
})
