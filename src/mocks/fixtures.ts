import { stories } from './stories'
import type { AnonymousUser, Confession, Comment, Notification } from '../types/domain'
const names = [
  'Oyen Senja',
  'Arnab Bulan',
  'Katak Lofi',
  'Itik Biru',
  'Hantu Kecil',
  'Kopi Hitam',
  'Panda Pagi',
  'Awan Putih',
  'Beruang Buku',
  'Oyen Hujan',
  'Mochi Ungu',
  'Katak Tasik',
  'Itik Embun',
  'Bayang Senja',
  'Kucing Malam',
  'Panda Malas',
  'Salji Kecil',
  'Madu Hutan',
]
const people: AnonymousUser[] = names.map((name, i) => ({
  name,
  avatar: i % 9,
  id: 'persona-' + i,
}))
export function generatePersona(seed: number): AnonymousUser {
  const names = ['Comel', 'Manis', 'Malu', 'Ceria', 'Bijak', 'Tenang']
  return {
    id: 'local',
    name: 'Si ' + names[seed % names.length] + ' #' + String(seed % 10000).padStart(4, '0'),
    avatar: (seed + 4) % 9,
  }
}
export const demoUser = generatePersona(3816)
export function fixtures(now: number) {
  const posts = stories.map<Confession>(([category, title, body], i) => {
    const minutes = [5, 18, 32, 51, 77, 106][i] ?? (i - 5) ** 1.38 * 37 + 125
    return {
      id: 'demo-' + (i + 1),
      category,
      title,
      body,
      warning: category === 'wellness' && i % 2 === 1 ? 'distress' : 'none',
      author: i === 12 || i === 22 ? demoUser : people[i % people.length]!,
      createdAt: now - Math.round(minutes) * 60000,
      counts: {
        loveIt: i ? 12 + ((i * 23) % 135) : 48,
        laugh: i === 1 ? 86 : i ? (i * 3) % 19 : 12,
        sad: ((i * 7) % 13) + 3,
        shocked: ((i * 8) % 12) + 2,
        relatable: ((i * 5) % 26) + 8,
      },
      commentCount: i ? 3 + ((i * 9) % 14) : 8,
    }
  })
  const alerts: Notification[] = (
    [
      'reactionNotice',
      'replyNotice',
      'activityNotice',
      'announcement',
      'reactionNotice',
      'replyNotice',
    ] as const
  ).map((kind, i) => ({
    kind,
    id: 'n' + i,
    postId: kind === 'announcement' ? undefined : i % 2 ? 'demo-23' : 'demo-13',
    read: i > 2,
    createdAt: now - [8, 31, 60, 124, 277, 480][i]! * 60000,
  }))
  return { posts, user: demoUser, notifications: alerts }
}
const dialogue = [
  'Aku ingat aku sorang je macam ni 😂',
  'Sama! Terus teringat masa sem satu dulu.',
  'Kan? Cepat betul masa berlalu.',
  'Cerita macam ni yang buat aku rindu kampus.',
  'Terima kasih sebab kongsi cerita ni.',
  'Ada kawan hantar luahan ni dalam group kami tadi.',
  'Sekarang dah ada topik nak borak masa makan nanti.',
  'Suka baca cerita pendek macam ni.',
  'Aku pun pernah lalui benda yang sama minggu lepas.',
  'Betul tu. Kadang-kadang benda kecil yang kita ingat lama.',
  'Mesti ramai boleh relate.',
  'Aku baru nak komen benda yang sama.',
  'Lepas ni kena buat sambungan cerita.',
  'Semoga urusan kau dipermudahkan!',
  'Baca ni sambil tunggu bas.',
  'Kawan bilik aku pun pernah cerita macam ni.',
]
const first = [
  'Esok datang lagi, bawa dua cawan kopi sekali 👀',
  'Kalau dia pun baca ni macam mana? 😂',
  'Itulah yang kita harapkan sebenarnya.',
  'Plot twist, dia pun dah lama habis study.',
  'Aku senyum sorang-sorang baca ni!',
  'Perpustakaan tu betul-betul tempat cari ilmu dan jodoh rupanya.',
  'Tolonglah bagi update esok.',
  'Semoga jumpa lagi!',
]
export function thread(post: Confession, now = Date.now()): Comment[] {
  const index = Number(post.id.split('-')[1]) || 0
  return Array.from({ length: post.commentCount }, (_, i) => ({
    postId: post.id,
    id: post.id + '-c' + i,
    parentId: i === 1 || i === 2 || i === 6 ? post.id + '-c' + (i === 6 ? 5 : i - 1) : undefined,
    author: people[(index + i * 5) % people.length]!,
    body: index === 1 ? first[i]! : dialogue[(i + index) % dialogue.length]!,
    createdAt:
      post.createdAt + Math.floor(((now - post.createdAt) * (i + 1)) / (post.commentCount + 1)),
  }))
}
