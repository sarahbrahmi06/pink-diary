'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Pin, 
  Heart, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Clock,
  BookOpen
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DiaryEntry, MOODS } from '@/lib/diary-types'
import { togglePin, toggleFavorite, deleteEntry } from '@/lib/diary-store'

interface EntryCardProps {
  entry: DiaryEntry
  index: number
  onEdit: (entry: DiaryEntry) => void
  onRefresh: () => void
}

export function EntryCard({ entry, index, onEdit, onRefresh }: EntryCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  
  const handleTogglePin = () => {
    togglePin(entry.id)
    onRefresh()
  }
  
  const handleToggleFavorite = () => {
    toggleFavorite(entry.id)
    onRefresh()
  }
  
  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteEntry(entry.id)
      onRefresh()
    }
  }

  const readingTime = Math.max(1, Math.ceil(entry.wordCount / 200))
  const mood = MOODS[entry.mood]
  
  const formattedDate = new Date(entry.createdAt).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4, scale: 1.01 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="relative"
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1000px',
      }}
    >
      <div 
        className={`glass rounded-2xl p-5 cursor-pointer transition-all duration-300 ${
          entry.isPinned ? 'ring-2 ring-primary/50' : ''
        }`}
        onClick={() => onEdit(entry)}
        style={{
          transform: isHovered ? 'rotateX(2deg) rotateY(-2deg)' : 'none',
        }}
      >
        {/* Pin indicator */}
        {entry.isPinned && (
          <div className="absolute -top-2 -right-2">
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-8 h-8 rose-gradient rounded-full flex items-center justify-center shadow-lg"
            >
              <Pin className="w-4 h-4 text-white" />
            </motion.div>
          </div>
        )}
        
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-serif font-semibold text-lg text-foreground truncate">
              {entry.title || 'Untitled Entry'}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-muted-foreground">{formattedDate}</span>
              <span className="text-muted-foreground/50">·</span>
              <span className={`text-sm ${mood.color}`}>{mood.emoji} {mood.label}</span>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(entry) }}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleTogglePin() }}>
                <Pin className="w-4 h-4 mr-2" />
                {entry.isPinned ? 'Unpin' : 'Pin'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleToggleFavorite() }}>
                <Heart className="w-4 h-4 mr-2" />
                {entry.isFavorite ? 'Unfavorite' : 'Favorite'}
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={(e) => { e.stopPropagation(); handleDelete() }}
                className="text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Content preview */}
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
          {entry.content || 'No content...'}
        </p>
        
        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <BookOpen className="w-3 h-3" />
              <span>{entry.wordCount} words</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{readingTime} min read</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {entry.isFavorite && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-primary"
              >
                <Heart className="w-4 h-4 fill-current" />
              </motion.div>
            )}
          </div>
        </div>
        
        {/* Tags */}
        {entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {entry.tags.slice(0, 3).map((tag) => (
              <span 
                key={tag}
                className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded-full"
              >
                #{tag}
              </span>
            ))}
            {entry.tags.length > 3 && (
              <span className="px-2 py-0.5 text-xs text-muted-foreground">
                +{entry.tags.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}
