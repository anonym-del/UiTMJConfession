import {
  Building2,
  Heart,
  GraduationCap,
  Users,
  BedDouble,
  Flower2,
  Laugh,
  Lightbulb,
  CloudMoon,
  Search,
  Gift,
  MessagesSquare,
  type LucideIcon,
} from 'lucide-react'
import type { Category, Reaction } from '../types/domain'
export const visual: Record<Category, [LucideIcon, string]> = {
  campus: [Building2, '#8aabff'],
  love: [Heart, '#ff77ad'],
  academic: [GraduationCap, '#b393ff'],
  friendship: [Users, '#5ed8b6'],
  hostel: [BedDouble, '#ffac73'],
  wellness: [Flower2, '#6cddd6'],
  funny: [Laugh, '#ffd26d'],
  advice: [Lightbulb, '#ffe48b'],
  random: [CloudMoon, '#98d7ff'],
  lost: [Search, '#ff9384'],
  thanks: [Gift, '#f094ec'],
  general: [MessagesSquare, '#abbcda'],
}
export const faces: Record<Reaction, string> = {
  loveIt: '❤️',
  laugh: '😂',
  sad: '😢',
  shocked: '😮',
  relatable: '🥹',
}
