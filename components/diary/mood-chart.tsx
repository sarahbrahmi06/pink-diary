'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { MOODS, Mood } from '@/lib/diary-types'
import { getStats } from '@/lib/diary-store'

const moodValues: Record<Mood, number> = {
  terrible: 1,
  sad: 2,
  neutral: 3,
  happy: 4,
  amazing: 5,
}

export function MoodChart() {
  const stats = getStats()
  
  const chartData = useMemo(() => {
    // Get last 14 days of mood data
    const today = new Date()
    const data: Array<{ date: string; mood: Mood | null; value: number }> = []
    
    for (let i = 13; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      // Find the last mood entry for this date
      const dayMoods = stats.moodHistory.filter(m => 
        m.date.startsWith(dateStr)
      )
      
      const lastMood = dayMoods.length > 0 ? dayMoods[dayMoods.length - 1].mood : null
      
      data.push({
        date: dateStr,
        mood: lastMood,
        value: lastMood ? moodValues[lastMood] : 0,
      })
    }
    
    return data
  }, [stats.moodHistory])

  const moodCounts = useMemo(() => {
    const counts: Record<Mood, number> = {
      amazing: 0,
      happy: 0,
      neutral: 0,
      sad: 0,
      terrible: 0,
    }
    
    stats.moodHistory.forEach(m => {
      counts[m.mood]++
    })
    
    return counts
  }, [stats.moodHistory])

  const maxCount = Math.max(...Object.values(moodCounts), 1)

  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="font-serif text-lg font-semibold text-foreground mb-4">Mood Journey</h3>
      
      {/* Line chart */}
      <div className="relative h-24 mb-6">
        <svg className="w-full h-full" viewBox="0 0 280 80" preserveAspectRatio="none">
          {/* Grid lines */}
          {[1, 2, 3, 4, 5].map(level => (
            <line
              key={level}
              x1="0"
              y1={80 - (level * 16)}
              x2="280"
              y2={80 - (level * 16)}
              stroke="currentColor"
              strokeOpacity="0.1"
              strokeDasharray="4"
            />
          ))}
          
          {/* Line path */}
          {chartData.filter(d => d.value > 0).length > 1 && (
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
              d={chartData
                .map((d, i) => {
                  if (d.value === 0) return ''
                  const x = (i / (chartData.length - 1)) * 280
                  const y = 80 - (d.value * 16)
                  return `${i === 0 || chartData.slice(0, i).every(p => p.value === 0) ? 'M' : 'L'} ${x} ${y}`
                })
                .join(' ')}
              fill="none"
              stroke="url(#moodGradient)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          
          {/* Gradient definition */}
          <defs>
            <linearGradient id="moodGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="oklch(0.65 0.2 10)" />
              <stop offset="50%" stopColor="oklch(0.6 0.18 350)" />
              <stop offset="100%" stopColor="oklch(0.7 0.15 300)" />
            </linearGradient>
          </defs>
          
          {/* Data points */}
          {chartData.map((d, i) => {
            if (d.value === 0) return null
            const x = (i / (chartData.length - 1)) * 280
            const y = 80 - (d.value * 16)
            
            return (
              <motion.circle
                key={d.date}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 + i * 0.05 }}
                cx={x}
                cy={y}
                r="4"
                fill="white"
                stroke="oklch(0.65 0.2 10)"
                strokeWidth="2"
              />
            )
          })}
        </svg>
      </div>
      
      {/* Mood distribution */}
      <div className="space-y-2">
        {(Object.keys(MOODS) as Mood[]).map((mood) => (
          <div key={mood} className="flex items-center gap-3">
            <span className="w-6 text-center">{MOODS[mood].emoji}</span>
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(moodCounts[mood] / maxCount) * 100}%` }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="h-full rose-gradient rounded-full"
              />
            </div>
            <span className="text-xs text-muted-foreground w-6 text-right">{moodCounts[mood]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
