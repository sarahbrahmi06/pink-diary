'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { getStats } from '@/lib/diary-store'

export function StreakCalendar() {
  const stats = getStats()
  
  const calendarData = useMemo(() => {
    const today = new Date()
    const weeks: Array<Array<{ date: string; count: number; isToday: boolean }>> = []
    
    // Go back 12 weeks
    const startDate = new Date(today)
    startDate.setDate(startDate.getDate() - (12 * 7) - startDate.getDay())
    
    let currentWeek: Array<{ date: string; count: number; isToday: boolean }> = []
    
    for (let i = 0; i < 13 * 7; i++) {
      const date = new Date(startDate)
      date.setDate(date.getDate() + i)
      const dateStr = date.toISOString().split('T')[0]
      const isToday = dateStr === today.toISOString().split('T')[0]
      
      currentWeek.push({
        date: dateStr,
        count: stats.writingDays[dateStr] || 0,
        isToday,
      })
      
      if (currentWeek.length === 7) {
        weeks.push(currentWeek)
        currentWeek = []
      }
    }
    
    return weeks
  }, [stats.writingDays])

  const getIntensity = (count: number) => {
    if (count === 0) return 'bg-muted/50'
    if (count < 50) return 'bg-primary/30'
    if (count < 100) return 'bg-primary/50'
    if (count < 200) return 'bg-primary/70'
    return 'bg-primary'
  }

  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-lg font-semibold text-foreground">Writing Streak</h3>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold gradient-text">{stats.currentStreak}</span>
          <span className="text-sm text-muted-foreground">days</span>
        </div>
      </div>
      
      <div className="flex gap-1">
        {/* Day labels */}
        <div className="flex flex-col gap-1 mr-1">
          {days.map((day, i) => (
            <div key={i} className="w-3 h-3 text-[10px] text-muted-foreground flex items-center justify-center">
              {i % 2 === 1 ? day : ''}
            </div>
          ))}
        </div>
        
        {/* Calendar grid */}
        <div className="flex gap-1 overflow-x-auto">
          {calendarData.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((day, dayIndex) => (
                <motion.div
                  key={day.date}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: (weekIndex * 7 + dayIndex) * 0.005 }}
                  className={`w-3 h-3 rounded-sm ${getIntensity(day.count)} ${day.isToday ? 'ring-1 ring-primary ring-offset-1' : ''}`}
                  title={`${day.date}: ${day.count} words`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      
      {/* Legend */}
      <div className="flex items-center justify-end gap-2 mt-3 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 rounded-sm bg-muted/50" />
          <div className="w-3 h-3 rounded-sm bg-primary/30" />
          <div className="w-3 h-3 rounded-sm bg-primary/50" />
          <div className="w-3 h-3 rounded-sm bg-primary/70" />
          <div className="w-3 h-3 rounded-sm bg-primary" />
        </div>
        <span>More</span>
      </div>
    </div>
  )
}
