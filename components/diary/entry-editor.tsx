'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  Save, 
  Sparkles,
  Hash,
  MapPin,
  Cloud,
  Target,
  Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DiaryEntry, Mood, MOODS, DAILY_PROMPTS } from '@/lib/diary-types'
import { createEntry, updateEntry, getAllTags, deleteEntry } from '@/lib/diary-store'

interface EntryEditorProps {
  entry?: DiaryEntry
  isOpen: boolean
  onClose: () => void
  onSave: () => void
}

export function EntryEditor({ entry, isOpen, onClose, onSave }: EntryEditorProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [mood, setMood] = useState<Mood>('neutral')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [location, setLocation] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  
  const existingTags = getAllTags()
  const wordCount = content.split(/\s+/).filter(Boolean).length
  const wordGoal = 200
  const progress = Math.min((wordCount / wordGoal) * 100, 100)
  
  const dailyPrompt = DAILY_PROMPTS[new Date().getDate() % DAILY_PROMPTS.length]

  useEffect(() => {
    if (entry) {
      setTitle(entry.title)
      setContent(entry.content)
      setMood(entry.mood)
      setTags(entry.tags)
      setLocation(entry.location || '')
    } else {
      setTitle('')
      setContent('')
      setMood('neutral')
      setTags([])
      setLocation('')
    }
  }, [entry, isOpen])

  const handleSave = async () => {
    if (!content.trim() && !title.trim()) return
    
    setIsSaving(true)
    
    try {
      if (entry) {
        updateEntry(entry.id, {
          title: title || `Entry - ${new Date().toLocaleDateString()}`,
          content,
          mood,
          tags,
          location: location || undefined,
        })
      } else {
        createEntry({
          title: title || `Entry - ${new Date().toLocaleDateString()}`,
          content,
          mood,
          tags,
          isPinned: false,
          isFavorite: false,
          location: location || undefined,
        })
      }
      
      await new Promise(resolve => setTimeout(resolve, 500))
      onSave()
      onClose()
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddTag = (tag: string) => {
    const normalizedTag = tag.toLowerCase().trim()
    if (normalizedTag && !tags.includes(normalizedTag)) {
      setTags([...tags, normalizedTag])
    }
    setTagInput('')
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag))
  }

  const handleDelete = () => {
    if (entry && confirm('Are you sure you want to delete this entry?')) {
      deleteEntry(entry.id)
      onSave()
      onClose()
    }
  }

  const usePrompt = () => {
    setContent(dailyPrompt + '\n\n')
    setShowPrompt(false)
  }

  const filteredSuggestions = existingTags.filter(
    t => t.toLowerCase().includes(tagInput.toLowerCase()) && !tags.includes(t)
  ).slice(0, 5)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-2xl md:max-h-[90vh] bg-background rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="font-serif text-xl font-semibold gradient-text">
                {entry ? 'Edit Entry' : 'New Entry'}
              </h2>
              <div className="flex items-center gap-2">
                {entry && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleDelete}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
            
            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Daily Prompt */}
              {!entry && !showPrompt && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass rounded-xl p-4 cursor-pointer hover:bg-primary/5 transition-colors"
                  onClick={() => setShowPrompt(true)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-gold" />
                    <span className="text-sm font-medium text-gold">Daily Prompt</span>
                  </div>
                  <p className="text-sm text-muted-foreground italic">{dailyPrompt}</p>
                </motion.div>
              )}
              
              {showPrompt && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-2"
                >
                  <Button onClick={usePrompt} className="rose-gradient text-primary-foreground">
                    Use This Prompt
                  </Button>
                  <Button variant="ghost" onClick={() => setShowPrompt(false)}>
                    Skip
                  </Button>
                </motion.div>
              )}
              
              {/* Title */}
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your entry a title..."
                className="text-xl font-serif border-0 bg-transparent px-0 focus-visible:ring-0 placeholder:text-muted-foreground/50"
              />
              
              {/* Mood selector */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">How are you feeling?</span>
                <div className="flex gap-1">
                  {(Object.keys(MOODS) as Mood[]).map((m) => (
                    <motion.button
                      key={m}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setMood(m)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-lg transition-all ${
                        mood === m 
                          ? 'bg-primary/20 ring-2 ring-primary' 
                          : 'hover:bg-muted'
                      }`}
                    >
                      {MOODS[m].emoji}
                    </motion.button>
                  ))}
                </div>
              </div>
              
              {/* Content textarea */}
              <div className="relative">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your thoughts..."
                  className="w-full h-64 resize-none bg-transparent border-0 focus:outline-none focus:ring-0 text-foreground placeholder:text-muted-foreground/50 leading-relaxed"
                />
              </div>
              
              {/* Word count progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Word Goal</span>
                  </div>
                  <span className={wordCount >= wordGoal ? 'text-green-500' : 'text-muted-foreground'}>
                    {wordCount} / {wordGoal} words
                  </span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className={`h-full rounded-full ${
                      progress >= 100 ? 'bg-green-500' : 'rose-gradient'
                    }`}
                  />
                </div>
              </div>
              
              {/* Tags */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Tags</span>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <motion.span
                      key={tag}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm flex items-center gap-1"
                    >
                      #{tag}
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </motion.span>
                  ))}
                  
                  <div className="relative">
                    <Input
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddTag(tagInput)
                        }
                      }}
                      placeholder="Add tag..."
                      className="h-8 w-32 text-sm"
                    />
                    
                    {/* Tag suggestions */}
                    {tagInput && filteredSuggestions.length > 0 && (
                      <div className="absolute top-full left-0 mt-1 w-40 glass rounded-lg shadow-lg py-1 z-10">
                        {filteredSuggestions.map((tag) => (
                          <button
                            key={tag}
                            onClick={() => handleAddTag(tag)}
                            className="w-full px-3 py-1.5 text-left text-sm hover:bg-primary/10 transition-colors"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Location */}
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Add location (optional)"
                  className="flex-1 h-8 text-sm"
                />
              </div>
            </div>
            
            {/* Footer */}
            <div className="p-4 border-t border-border">
              <Button
                onClick={handleSave}
                disabled={isSaving || (!content.trim() && !title.trim())}
                className="w-full h-12 rose-gradient text-primary-foreground font-semibold rounded-xl"
              >
                {isSaving ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Sparkles className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    {entry ? 'Save Changes' : 'Save Entry'}
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
