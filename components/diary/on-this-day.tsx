'use client'

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, ChevronRight } from 'lucide-react'
import { getOnThisDay } from '@/lib/diary-store'
import { MOODS } from '@/lib/diary-types'

interface OnThisDayProps {
  onViewEntry: (entryId: string) => void
}

export function OnThisDay({ onViewEntry }: OnThisDayProps) {
  const memories = useMemo(() => getOnThisDay(), [])

  if (memories.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-5 mb-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full rose-gradient flex items-center justify-center">
          <Calendar className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="font-serif font-semibold text-foreground">On This Day</h3>
          <p className="text-xs text-muted-foreground">
            {memories.length} {memories.length === 1 ? 'memory' : 'memories'} from the past
          </p>
        </div>
      </div>
      
      <div className="space-y-3">
        {memories.map((entry, index) => {
          const year = new Date(entry.createdAt).getFullYear()
          const mood = MOODS[entry.mood]
          
          return (
            <motion.button
              key={entry.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => onViewEntry(entry.id)}
              className="w-full p-3 bg-background/50 rounded-xl text-left hover:bg-background/80 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-muted-foreground">{year}</span>
                  <span className={mood.color}>{mood.emoji}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="text-sm text-foreground mt-1 line-clamp-2">
                {entry.title || entry.content.slice(0, 100)}
              </p>
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}
