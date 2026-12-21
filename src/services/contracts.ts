import type {
  AnonymousUser,
  Bookmark,
  CategorySummary,
  Comment,
  Confession,
  Notification,
  Preferences,
  ReactionChoice,
  Report,
  Submission,
} from '../types/domain'

export interface Snapshot {
  user: AnonymousUser
  posts: Confession[]
  notifications: Notification[]
}
export interface ConfessionRepository {
  load(signal: AbortSignal): Promise<Snapshot>
  create(data: Submission): Promise<Confession>
}
export interface CommentRepository {
  comments(postId: string, signal: AbortSignal): Promise<Comment[]>
  comment(postId: string, body: string, parentId?: string): Promise<Comment>
}
export interface EngagementRepository {
  react(change: ReactionChoice): Promise<void>
  bookmark(change: Bookmark): Promise<void>
  markRead(ids: string[]): Promise<void>
}
export type ModerationReceipt = { status: 'simulated' | 'queued'; reference: string }
export interface ModerationRepository {
  report(data: Report): Promise<ModerationReceipt>
}
export class ServiceError extends Error {
  constructor(
    public readonly reason: 'invalid' | 'rateLimited' | 'moderated' | 'unavailable',
    public readonly retryAfterSeconds?: number,
  ) {
    super(reason)
  }
}
export type CommunityRepository = ConfessionRepository &
  CommentRepository &
  EngagementRepository &
  ModerationRepository
export interface PreferenceStore {
  read(): Preferences
  write(preferences: Preferences): boolean
}
export interface CategoryRepository {
  summarize(posts: Confession[], now: number): CategorySummary[]
}
