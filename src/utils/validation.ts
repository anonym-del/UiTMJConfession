import { categories, warnings, type Draft } from '../types/domain'
import type { Key } from '../i18n'
export const limit = 1000
export const blankDraft: Draft = { title: '', body: '', warning: 'none', category: '' }
const segmenter =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null
function split(input: string) {
  return segmenter ? Array.from(segmenter.segment(input), (x) => x.segment) : Array.from(input)
}
export const textLength = (input: string) => split(input).length
export const clipText = (input: string, max: number) =>
  split(input.slice(0, max * 16))
    .slice(0, max)
    .join('')
export const hasText = (draft: Draft) =>
  !!(draft.title || draft.body || draft.category || draft.warning !== 'none')
export const isText = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.length <= max * 16 && textLength(v) <= max
export function validateDraft(draft: Draft, agreed: boolean) {
  const errors: Partial<Record<keyof Draft | 'agree', Key>> = {}
  if (!isText(draft.title, 100)) errors.title = 'badTitle'
  if (!isText(draft.body, limit) || !draft.body.trim()) errors.body = 'badBody'
  if (!draft.category || !categories.includes(draft.category)) errors.category = 'badCategory'
  if (!warnings.includes(draft.warning)) errors.warning = 'badWarning'
  if (!agreed) errors.agree = 'badAgree'
  return errors
}
export function validDraft(value: unknown): value is Draft {
  if (!value || typeof value !== 'object') return false
  const d = value as Draft
  return (
    isText(d.title, 100) &&
    isText(d.body, limit) &&
    (d.category === '' || categories.includes(d.category)) &&
    warnings.includes(d.warning)
  )
}
export function validComment(body: string) {
  return isText(body, 400) && !!body.trim()
}
