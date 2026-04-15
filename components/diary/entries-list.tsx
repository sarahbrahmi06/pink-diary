'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  Filter, 
  X,
  Calendar,
  SortAsc,
  SortDesc,
  Grid3X3,
  List,
  Pin,
  Heart
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { EntryCard } from './entry-card'
import { DiaryEntry, Mood, MOODS } from '@/lib/diary-types'
import { getEntries, getAllTags } from '@/lib/diary-store'

interface EntriesListProps {
  onEdit: (entry: DiaryEntry) => void
  refreshKey: number
}

type SortOption = 'newest' | 'oldest' | 'wordCount'
type ViewMode = 'grid' | 'list'

export function EntriesList({ onEdit, refreshKey }: EntriesListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  
  const allTags = getAllTags()

  useEffect(() => {
    setEntries(getEntries())
  }, [refreshKey])

  const filteredEntries = useMemo(() => {
    let result = [...entries]
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(e => 
        e.title.toLowerCase().includes(query) ||
        e.content.toLowerCase().includes(query) ||
        e.tags.some(t => t.toLowerCase().includes(query))
      )
    }
    
    // Mood filter
    if (selectedMood) {
      result = result.filter(e => e.mood === selectedMood)
    }
    
    // Tags filter
    if (selectedTags.length > 0) {
      result = result.filter(e => 
        selectedTags.some(tag => e.tags.includes(tag))
      )
    }
    
    // Sort - pinned entries always first
    const pinned = result.filter(e => e.isPinned)
    const unpinned = result.filter(e => !e.isPinned)
    
    const sortFn = (a: DiaryEntry, b: DiaryEntry) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case 'wordCount':
          return b.wordCount - a.wordCount
        default:
          return 0
      }
    }
    
    return [...pinned.sort(sortFn), ...unpinned.sort(sortFn)]
  }, [entries, searchQuery, selectedMood, selectedTags, sortBy])

  const handleRefresh = () => {
    setEntries(getEntries())
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedMood(null)
    setSelectedTags([])
  }

  const hasActiveFilters = searchQuery || selectedMood || selectedTags.length > 0

  return (
    <div className="space-y-4">
      {/* Search and filters bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries..."
            className="pl-10 bg-background/50 border-border/50"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className={`gap-2 ${hasActiveFilters ? 'border-primary text-primary' : ''}`}
          >
            <Filter className="w-4 h-4" />
            Filters
            {hasActiveFilters && (
              <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                {(selectedMood ? 1 : 0) + selectedTags.length}
              </span>
            )}
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                {sortBy === 'newest' ? <SortDesc className="w-4 h-4" /> : <SortAsc className="w-4 h-4" />}
                Sort
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass">
              <DropdownMenuItem onClick={() => setSortBy('newest')}>
                Newest First
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy('oldest')}>
                Oldest First
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy('wordCount')}>
                Most Words
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <div className="flex border border-border rounded-lg overflow-hidden">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('grid')}
              className="rounded-none"
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('list')}
              className="rounded-none"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* Filter chips */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3 overflow-hidden"
          >
            {/* Mood filters */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">Mood:</span>
              {(Object.keys(MOODS) as Mood[]).map((mood) => (
                <Button
                  key={mood}
                  variant={selectedMood === mood ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedMood(selectedMood === mood ? null : mood)}
                  className="gap-1"
                >
                  {MOODS[mood].emoji} {MOODS[mood].label}
                </Button>
              ))}
            </div>
            
            {/* Tag filters */}
            {allTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">Tags:</span>
                {allTags.slice(0, 10).map((tag) => (
                  <Button
                    key={tag}
                    variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setSelectedTags(prev => 
                        prev.includes(tag) 
                          ? prev.filter(t => t !== tag)
                          : [...prev, tag]
                      )
                    }}
                  >
                    #{tag}
                  </Button>
                ))}
              </div>
            )}
            
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground"
              >
                <X className="w-4 h-4 mr-1" />
                Clear all filters
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Results count */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}
        </span>
        {hasActiveFilters && (
          <span>
            (filtered from {entries.length} total)
          </span>
        )}
      </div>
      
      {/* Entries grid/list */}
      {filteredEntries.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
            <Calendar className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-serif text-xl font-semibold mb-2">No entries found</h3>
          <p className="text-muted-foreground">
            {hasActiveFilters 
              ? 'Try adjusting your filters or search query'
              : 'Start writing your first entry to begin your journey'}
          </p>
        </motion.div>
      ) : (
        <div className={`${
          viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 gap-4' 
            : 'space-y-3'
        }`}>
          {filteredEntries.map((entry, index) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              index={index}
              onEdit={onEdit}
              onRefresh={handleRefresh}
            />
          ))}
        </div>
      )}
    </div>
  )
}
