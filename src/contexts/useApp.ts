import { createContext, useContext } from 'react'
import type {
  AnonymousUser,
  Confession,
  Notification,
  Preferences,
  Reaction,
  Submission,
  Report,
  Draft,
} from '../types/domain'
import type { Key } from '../i18n'
import type { CommunityRepository } from '../services/contracts'
export interface AppState {
  repo: CommunityRepository
  prefs: Preferences
  update: (p: Partial<Preferences>) => void
  t: (id: Key) => string
  me: AnonymousUser
  posts: Confession[]
  alerts: Notification[]
  read: (id?: string) => void
  status: 'loading' | 'empty' | 'ready' | 'error'
  retry: () => void
  saved: string[]
  toggleSave: (id: string) => void
  choices: Record<string, Reaction | undefined>
  react: (post: Confession, choice: Reaction) => void
  report: (data: Report) => Promise<boolean>
  create: (data: Submission) => Promise<Confession>
  commentAdded: (postId: string) => void
  history: string[]
  remember: (query: string) => void
  clearHistory: () => void
  draft: Draft
  editDraft: (draft: Draft) => void
  draftStored: boolean
  reset: () => void
  toast: (key: Key) => void
}
export const AppContext = createContext<AppState | null>(null)
export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('AppProvider is missing')
  return context
}
