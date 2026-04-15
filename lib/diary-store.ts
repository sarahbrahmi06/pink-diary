'use client'

import { DiaryEntry, UserStats, Badge, BADGES, LEVELS, Mood } from './diary-types'

const STORAGE_KEYS = {
  entries: 'velvet-diary-entries',
  stats: 'velvet-diary-stats',
  password: 'velvet-diary-password',
  theme: 'velvet-diary-theme',
  settings: 'velvet-diary-settings',
}

// Helper to check if we're in browser
const isBrowser = typeof window !== 'undefined'

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// Get all entries
export function getEntries(): DiaryEntry[] {
  if (!isBrowser) return []
  const data = localStorage.getItem(STORAGE_KEYS.entries)
  return data ? JSON.parse(data) : []
}

// Save entries
export function saveEntries(entries: DiaryEntry[]): void {
  if (!isBrowser) return
  localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries))
}

// Get single entry
export function getEntry(id: string): DiaryEntry | undefined {
  const entries = getEntries()
  return entries.find(e => e.id === id)
}

// Create entry
export function createEntry(entry: Omit<DiaryEntry, 'id' | 'createdAt' | 'updatedAt' | 'wordCount'>): DiaryEntry {
  const entries = getEntries()
  const now = new Date().toISOString()
  const wordCount = entry.content.split(/\s+/).filter(Boolean).length
  
  const newEntry: DiaryEntry = {
    ...entry,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
    wordCount,
  }
  
  entries.unshift(newEntry)
  saveEntries(entries)
  
  // Update stats
  updateStatsOnNewEntry(newEntry)
  
  return newEntry
}

// Update entry
export function updateEntry(id: string, updates: Partial<DiaryEntry>): DiaryEntry | undefined {
  const entries = getEntries()
  const index = entries.findIndex(e => e.id === id)
  
  if (index === -1) return undefined
  
  const wordCount = updates.content 
    ? updates.content.split(/\s+/).filter(Boolean).length 
    : entries[index].wordCount
  
  entries[index] = {
    ...entries[index],
    ...updates,
    wordCount,
    updatedAt: new Date().toISOString(),
  }
  
  saveEntries(entries)
  return entries[index]
}

// Delete entry
export function deleteEntry(id: string): boolean {
  const entries = getEntries()
  const filtered = entries.filter(e => e.id !== id)
  
  if (filtered.length === entries.length) return false
  
  saveEntries(filtered)
  return true
}

// Toggle pin
export function togglePin(id: string): DiaryEntry | undefined {
  const entries = getEntries()
  const entry = entries.find(e => e.id === id)
  if (!entry) return undefined
  
  return updateEntry(id, { isPinned: !entry.isPinned })
}

// Toggle favorite
export function toggleFavorite(id: string): DiaryEntry | undefined {
  const entries = getEntries()
  const entry = entries.find(e => e.id === id)
  if (!entry) return undefined
  
  return updateEntry(id, { isFavorite: !entry.isFavorite })
}

// Get stats
export function getStats(): UserStats {
  if (!isBrowser) {
    return {
      totalEntries: 0,
      totalWords: 0,
      currentStreak: 0,
      longestStreak: 0,
      level: 1,
      xp: 0,
      badges: [],
      writingDays: {},
      moodHistory: [],
    }
  }
  
  const data = localStorage.getItem(STORAGE_KEYS.stats)
  if (data) return JSON.parse(data)
  
  // Initialize stats
  const initialStats: UserStats = {
    totalEntries: 0,
    totalWords: 0,
    currentStreak: 0,
    longestStreak: 0,
    level: 1,
    xp: 0,
    badges: [],
    writingDays: {},
    moodHistory: [],
  }
  
  localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(initialStats))
  return initialStats
}

// Save stats
export function saveStats(stats: UserStats): void {
  if (!isBrowser) return
  localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats))
}

// Update stats on new entry
function updateStatsOnNewEntry(entry: DiaryEntry): void {
  const stats = getStats()
  const today = new Date().toISOString().split('T')[0]
  const hour = new Date().getHours()
  
  // Update basic stats
  stats.totalEntries++
  stats.totalWords += entry.wordCount
  
  // Update writing days
  stats.writingDays[today] = (stats.writingDays[today] || 0) + entry.wordCount
  
  // Update mood history
  stats.moodHistory.push({ date: entry.createdAt, mood: entry.mood })
  
  // Calculate streak
  const sortedDays = Object.keys(stats.writingDays).sort().reverse()
  let streak = 0
  const checkDate = new Date()
  
  for (const day of sortedDays) {
    const dayDate = new Date(day)
    const diffDays = Math.floor((checkDate.getTime() - dayDate.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffDays <= 1) {
      streak++
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      break
    }
  }
  
  stats.currentStreak = streak
  stats.longestStreak = Math.max(stats.longestStreak, streak)
  
  // Add XP (10 XP per entry + 1 XP per 10 words)
  const xpGained = 10 + Math.floor(entry.wordCount / 10)
  stats.xp += xpGained
  
  // Check level up
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (stats.xp >= LEVELS[i].xpRequired) {
      stats.level = LEVELS[i].level
      break
    }
  }
  
  // Check badges
  const earnedBadgeIds = stats.badges.map(b => b.id)
  
  // First entry badge
  if (stats.totalEntries === 1 && !earnedBadgeIds.includes('first-entry')) {
    const badge = BADGES.find(b => b.id === 'first-entry')!
    stats.badges.push({ ...badge, unlockedAt: new Date().toISOString() })
  }
  
  // 7 day streak
  if (stats.currentStreak >= 7 && !earnedBadgeIds.includes('7-day-streak')) {
    const badge = BADGES.find(b => b.id === '7-day-streak')!
    stats.badges.push({ ...badge, unlockedAt: new Date().toISOString() })
  }
  
  // 30 day streak
  if (stats.currentStreak >= 30 && !earnedBadgeIds.includes('30-day-streak')) {
    const badge = BADGES.find(b => b.id === '30-day-streak')!
    stats.badges.push({ ...badge, unlockedAt: new Date().toISOString() })
  }
  
  // Night owl (after midnight)
  if (hour >= 0 && hour < 4 && !earnedBadgeIds.includes('night-owl')) {
    const badge = BADGES.find(b => b.id === 'night-owl')!
    stats.badges.push({ ...badge, unlockedAt: new Date().toISOString() })
  }
  
  // Early bird (before 6 AM)
  if (hour >= 4 && hour < 6 && !earnedBadgeIds.includes('early-bird')) {
    const badge = BADGES.find(b => b.id === 'early-bird')!
    stats.badges.push({ ...badge, unlockedAt: new Date().toISOString() })
  }
  
  // Wordsmith (10,000 words)
  if (stats.totalWords >= 10000 && !earnedBadgeIds.includes('wordsmith')) {
    const badge = BADGES.find(b => b.id === 'wordsmith')!
    stats.badges.push({ ...badge, unlockedAt: new Date().toISOString() })
  }
  
  // Storyteller (50 entries)
  if (stats.totalEntries >= 50 && !earnedBadgeIds.includes('storyteller')) {
    const badge = BADGES.find(b => b.id === 'storyteller')!
    stats.badges.push({ ...badge, unlockedAt: new Date().toISOString() })
  }
  
  // Emotional range (all 5 moods used)
  const uniqueMoods = new Set(stats.moodHistory.map(m => m.mood))
  if (uniqueMoods.size >= 5 && !earnedBadgeIds.includes('emotional-range')) {
    const badge = BADGES.find(b => b.id === 'emotional-range')!
    stats.badges.push({ ...badge, unlockedAt: new Date().toISOString() })
  }
  
  saveStats(stats)
}

// Password management
export function setPassword(password: string): void {
  if (!isBrowser) return
  // Simple hash for demo - in production use proper encryption
  const hash = btoa(password)
  localStorage.setItem(STORAGE_KEYS.password, hash)
}

export function checkPassword(password: string): boolean {
  if (!isBrowser) return false
  const stored = localStorage.getItem(STORAGE_KEYS.password)
  if (!stored) return true // No password set
  return btoa(password) === stored
}

export function hasPassword(): boolean {
  if (!isBrowser) return false
  return !!localStorage.getItem(STORAGE_KEYS.password)
}

export function removePassword(): void {
  if (!isBrowser) return
  localStorage.removeItem(STORAGE_KEYS.password)
}

// Search entries
export function searchEntries(query: string, filters?: {
  mood?: Mood
  tags?: string[]
  dateFrom?: string
  dateTo?: string
  minWords?: number
  maxWords?: number
}): DiaryEntry[] {
  let entries = getEntries()
  
  // Text search
  if (query) {
    const lowerQuery = query.toLowerCase()
    entries = entries.filter(e => 
      e.title.toLowerCase().includes(lowerQuery) ||
      e.content.toLowerCase().includes(lowerQuery) ||
      e.tags.some(t => t.toLowerCase().includes(lowerQuery))
    )
  }
  
  // Mood filter
  if (filters?.mood) {
    entries = entries.filter(e => e.mood === filters.mood)
  }
  
  // Tags filter
  if (filters?.tags && filters.tags.length > 0) {
    entries = entries.filter(e => 
      filters.tags!.some(tag => e.tags.includes(tag))
    )
  }
  
  // Date range filter
  if (filters?.dateFrom) {
    entries = entries.filter(e => e.createdAt >= filters.dateFrom!)
  }
  if (filters?.dateTo) {
    entries = entries.filter(e => e.createdAt <= filters.dateTo!)
  }
  
  // Word count filter
  if (filters?.minWords) {
    entries = entries.filter(e => e.wordCount >= filters.minWords!)
  }
  if (filters?.maxWords) {
    entries = entries.filter(e => e.wordCount <= filters.maxWords!)
  }
  
  return entries
}

// Get all unique tags
export function getAllTags(): string[] {
  const entries = getEntries()
  const tagSet = new Set<string>()
  entries.forEach(e => e.tags.forEach(t => tagSet.add(t)))
  return Array.from(tagSet).sort()
}

// Get entries for "On This Day" feature
export function getOnThisDay(): DiaryEntry[] {
  const entries = getEntries()
  const today = new Date()
  const month = today.getMonth()
  const day = today.getDate()
  
  return entries.filter(e => {
    const entryDate = new Date(e.createdAt)
    return entryDate.getMonth() === month && 
           entryDate.getDate() === day &&
           entryDate.getFullYear() !== today.getFullYear()
  })
}

// Get daily prompt based on date
export function getDailyPrompt(): string {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
  const { DAILY_PROMPTS } = require('./diary-types')
  return DAILY_PROMPTS[dayOfYear % DAILY_PROMPTS.length]
}

// Get random quote
export function getRandomQuote(): { text: string; author: string } {
  const { QUOTES } = require('./diary-types')
  return QUOTES[Math.floor(Math.random() * QUOTES.length)]
}
