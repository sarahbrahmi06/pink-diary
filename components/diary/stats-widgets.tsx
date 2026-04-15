'use client'

import { motion } from 'framer-motion'
import { BookOpen, Feather, Trophy, Flame, Star, Clock } from 'lucide-react'
import { getStats, getEntries } from '@/lib/diary-store'
import { LEVELS } from '@/lib/diary-types'

export function StatsWidgets() {
  const stats = getStats()
  const entries = getEntries()
  
  const currentLevel = LEVELS.find(l => l.level === stats.level) || LEVELS[0]
  const nextLevel = LEVELS.find(l => l.level === stats.level + 1)
  const xpProgress = nextLevel 
    ? ((stats.xp - currentLevel.xpRequired) / (nextLevel.xpRequired - currentLevel.xpRequired)) * 100
    : 100

  const statCards = [
    {
      icon: BookOpen,
      label: 'Total Entries',
      value: stats.totalEntries,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      icon: Feather,
      label: 'Words Written',
      value: stats.totalWords.toLocaleString(),
      color: 'text-accent',
      bg: 'bg-accent/10',
    },
    {
      icon: Flame,
      label: 'Current Streak',
      value: `${stats.currentStreak} days`,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
    },
    {
      icon: Trophy,
      label: 'Longest Streak',
      value: `${stats.longestStreak} days`,
      color: 'text-gold',
      bg: 'bg-gold/10',
    },
  ]

  return (
    <div className="space-y-4">
      {/* Level Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-gold fill-gold" />
            <span className="font-serif font-semibold">Level {stats.level}</span>
          </div>
          <span className="text-sm text-muted-foreground">{currentLevel.name}</span>
        </div>
        
        <div className="relative h-3 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${xpProgress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="absolute inset-y-0 left-0 rose-gradient rounded-full"
          />
        </div>
        
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>{stats.xp} XP</span>
          {nextLevel && <span>{nextLevel.xpRequired} XP</span>}
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="glass rounded-xl p-4"
          >
            <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center mb-2`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Badges */}
      {stats.badges.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-5"
        >
          <h3 className="font-serif font-semibold mb-3 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-gold" />
            Achievements
          </h3>
          <div className="flex flex-wrap gap-2">
            {stats.badges.map((badge) => (
              <motion.div
                key={badge.id}
                whileHover={{ scale: 1.1 }}
                className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-lg cursor-help"
                title={`${badge.name}: ${badge.description}`}
              >
                {badge.icon}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent Activity */}
      {entries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-5"
        >
          <h3 className="font-serif font-semibold mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Recent Activity
          </h3>
          <div className="space-y-2">
            {entries.slice(0, 3).map((entry) => (
              <div key={entry.id} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <span className="flex-1 truncate text-foreground">{entry.title}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(entry.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
