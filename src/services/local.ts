import { reactions, type Draft, type Preferences, type Reaction } from '../types/domain'
import { blankDraft, validDraft, isText } from '../utils/validation'
import type { PreferenceStore } from './contracts'
const prefix = 'uitmj.demo.v1.'
export const defaults: Preferences = {
  language: 'ms',
  theme: 'dark',
  compact: false,
  reduced: false,
  hideWarnings: true,
  keepHistory: false,
  keepDraft: false,
  showActivity: true,
}
type Slot = 'prefs' | 'choices' | 'bookmarks' | 'draft' | 'history' | 'read'
function get(key: Slot): unknown {
  try {
    return JSON.parse(localStorage.getItem(prefix + key) || 'null')
  } catch {
    return null
  }
}
export function put(key: Slot, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(prefix + key)
    else localStorage.setItem(prefix + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export const preferences: PreferenceStore = {
  read() {
    const val = get('prefs')
    const p = { ...defaults }
    if (val && typeof val === 'object') {
      for (const k of Object.keys(p) as (keyof Preferences)[]) {
        const v = (val as Record<string, unknown>)[k]
        if (k === 'language') {
          if (v === 'en') p.language = v
        } else if (k === 'theme') {
          if (v === 'light') p.theme = v
        } else if (typeof v === 'boolean') p[k] = v
      }
    }
    return p
  },
  write: (p) => put('prefs', p),
}
export function readIds(slot: 'bookmarks' | 'read') {
  const v = get(slot)
  return Array.isArray(v)
    ? v
        .filter((id): id is string => typeof id === 'string' && /^(demo-|n)\d{1,4}$/.test(id))
        .slice(0, 200)
    : []
}
export function readChoices(): Record<string, Reaction> {
  const v = get('choices')
  if (!v || typeof v !== 'object') return {}
  return Object.fromEntries(
    Object.entries(v)
      .filter(([key, value]) => /^demo-\d{1,4}$/.test(key) && reactions.includes(value))
      .slice(0, 200),
  )
}
export function readDraft(allowed: boolean): Draft {
  const d = allowed && get('draft')
  return validDraft(d)
    ? { title: d.title, body: d.body, warning: d.warning, category: d.category }
    : blankDraft
}
export function readHistory(allowed: boolean): string[] {
  const v = allowed && get('history')
  return Array.isArray(v)
    ? Array.from(new Set(v.filter((q) => isText(q, 80) && q.trim()))).slice(0, 5)
    : []
}
export function clearLocal() {
  const slots: Slot[] = ['prefs', 'choices', 'bookmarks', 'read', 'history', 'draft']
  return slots.map((key) => put(key, null)).every(Boolean)
}
