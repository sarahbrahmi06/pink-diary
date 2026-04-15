export type Mood = 'amazing' | 'happy' | 'neutral' | 'sad' | 'terrible'

export interface DiaryEntry {
  id: string
  title: string
  content: string
  mood: Mood
  tags: string[]
  createdAt: string
  updatedAt: string
  isPinned: boolean
  isFavorite: boolean
  wordCount: number
  images?: string[]
  location?: string
  weather?: string
}

export interface UserStats {
  totalEntries: number
  totalWords: number
  currentStreak: number
  longestStreak: number
  level: number
  xp: number
  badges: Badge[]
  writingDays: Record<string, number> // date -> word count
  moodHistory: Array<{ date: string; mood: Mood }>
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt?: string
}

export interface Theme {
  id: string
  name: string
  primary: string
  secondary: string
  accent: string
}

export const MOODS: Record<Mood, { emoji: string; label: string; color: string }> = {
  amazing: { emoji: '✨', label: 'Amazing', color: 'text-amber-500' },
  happy: { emoji: '😊', label: 'Happy', color: 'text-green-500' },
  neutral: { emoji: '😐', label: 'Neutral', color: 'text-blue-400' },
  sad: { emoji: '😢', label: 'Sad', color: 'text-purple-400' },
  terrible: { emoji: '😔', label: 'Terrible', color: 'text-rose-400' },
}

export const BADGES: Badge[] = [
  { id: 'first-entry', name: 'First Steps', description: 'Write your first diary entry', icon: '📝' },
  { id: '7-day-streak', name: 'Week Warrior', description: 'Write for 7 days in a row', icon: '🔥' },
  { id: '30-day-streak', name: 'Monthly Master', description: 'Write for 30 days in a row', icon: '⭐' },
  { id: 'night-owl', name: 'Night Owl', description: 'Write after midnight', icon: '🦉' },
  { id: 'early-bird', name: 'Early Bird', description: 'Write before 6 AM', icon: '🐦' },
  { id: 'wordsmith', name: 'Wordsmith', description: 'Write 10,000 total words', icon: '✍️' },
  { id: 'storyteller', name: 'Storyteller', description: 'Write 50 entries', icon: '📚' },
  { id: 'emotional-range', name: 'Emotional Range', description: 'Use all 5 moods', icon: '🎭' },
]

export const LEVELS = [
  { level: 1, name: 'Novice Writer', xpRequired: 0 },
  { level: 2, name: 'Aspiring Author', xpRequired: 100 },
  { level: 3, name: 'Diary Devotee', xpRequired: 300 },
  { level: 4, name: 'Journal Journeyman', xpRequired: 600 },
  { level: 5, name: 'Reflection Master', xpRequired: 1000 },
  { level: 6, name: 'Writing Sage', xpRequired: 1500 },
  { level: 7, name: 'Memory Keeper', xpRequired: 2100 },
  { level: 8, name: 'Soul Chronicler', xpRequired: 2800 },
  { level: 9, name: 'Life Narrator', xpRequired: 3600 },
  { level: 10, name: 'Legend', xpRequired: 5000 },
]

export const DAILY_PROMPTS = [
  "What made you smile today?",
  "What are you grateful for right now?",
  "Describe a moment that surprised you recently.",
  "What's something you learned today?",
  "How are you feeling in this exact moment?",
  "What's a small victory you had today?",
  "Describe your perfect day.",
  "What's been on your mind lately?",
  "Write about someone who inspires you.",
  "What would you tell your younger self?",
  "What's a goal you're working towards?",
  "Describe a memory that makes you happy.",
  "What's something you want to change?",
  "Write about a challenge you overcame.",
  "What brings you peace?",
]

export const QUOTES = [
  { text: "In the journal I do not just express myself more openly than I could to any person; I create myself.", author: "Susan Sontag" },
  { text: "Writing in a journal reminds you of your goals and of your learning in life.", author: "Robin Sharma" },
  { text: "Journal writing is a voyage to the interior.", author: "Christina Baldwin" },
  { text: "Fill your paper with the breathings of your heart.", author: "William Wordsworth" },
  { text: "The life of every man is a diary in which he means to write one story.", author: "James M. Barrie" },
  { text: "Keep a diary, and someday it'll keep you.", author: "Mae West" },
  { text: "Writing is the painting of the voice.", author: "Voltaire" },
  { text: "The act of writing is the act of discovering what you believe.", author: "David Hare" },
]
