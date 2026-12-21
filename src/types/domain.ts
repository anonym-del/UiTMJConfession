export const categories = [
  'campus',
  'love',
  'academic',
  'friendship',
  'hostel',
  'wellness',
  'funny',
  'advice',
  'random',
  'lost',
  'thanks',
  'general',
] as const
export type Category = (typeof categories)[number]
export const reactions = ['loveIt', 'laugh', 'sad', 'shocked', 'relatable'] as const
export type Reaction = (typeof reactions)[number]
export const warnings = ['none', 'distress', 'violence', 'sensitive'] as const
export type Warning = (typeof warnings)[number]
export type Sort = 'latest' | 'trending' | 'top'
export type Language = 'ms' | 'en'
export interface AnonymousUser {
  id: string
  name: string
  avatar: number
}
export interface Draft {
  title: string
  body: string
  category: Category | ''
  warning: Warning
}
export type Submission = Draft & { category: Category; acknowledged: true }
export interface Confession extends Omit<Submission, 'acknowledged'> {
  id: string
  author: AnonymousUser
  createdAt: number
  counts: Record<Reaction, number>
  commentCount: number
}
export interface Comment {
  id: string
  postId: string
  parentId?: string
  author: AnonymousUser
  body: string
  createdAt: number
}
export interface Bookmark {
  postId: string
  saved: boolean
}
export interface ReactionChoice {
  postId: string
  value: Reaction | null
}
export const reasons = [
  'harassment',
  'bullying',
  'doxxing',
  'defamation',
  'privacy',
  'threats',
  'spam',
  'inappropriate',
] as const
export type Reason = (typeof reasons)[number]
export interface Report {
  postId: string
  commentId?: string
  reason: Reason
}
export type NotificationType = 'reactionNotice' | 'replyNotice' | 'activityNotice' | 'announcement'
export interface Notification {
  id: string
  kind: NotificationType
  postId?: string
  createdAt: number
  read: boolean
}
export interface Preferences {
  theme: 'dark' | 'light'
  language: Language
  reduced: boolean
  compact: boolean
  keepHistory: boolean
  keepDraft: boolean
  hideWarnings: boolean
  showActivity: boolean
}
export interface FeedQuery {
  sort: Sort
  category: Category | ''
  term: string
}
export interface CategorySummary {
  id: Category
  total: number
  activity: number[]
}
