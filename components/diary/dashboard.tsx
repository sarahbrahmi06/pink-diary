'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Menu, Settings, LogOut, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { Sidebar } from './sidebar'
import { EntriesList } from './entries-list'
import { EntryEditor } from './entry-editor'
import { FloatingActionButton } from './floating-action-button'
import { OnThisDay } from './on-this-day'
import { Confetti } from './confetti'
import { ParticlesBackground } from './particles-background'
import { ToastProvider, useToast } from './toast'
import { DiaryEntry } from '@/lib/diary-types'
import { getStats, getEntry, removePassword } from '@/lib/diary-store'

interface DashboardProps {
  onLogout: () => void
}

function DashboardContent({ onLogout }: DashboardProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<DiaryEntry | undefined>()
  const [refreshKey, setRefreshKey] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const { showToast } = useToast()

  // Check for achievements on mount and after saving
  const checkAchievements = useCallback(() => {
    const stats = getStats()
    
    // Check for 7-day streak achievement
    if (stats.currentStreak === 7) {
      setShowConfetti(true)
      showToast('Achievement unlocked: Week Warrior!', 'achievement')
    }
  }, [showToast])

  useEffect(() => {
    checkAchievements()
  }, [checkAchievements])

  const handleNewEntry = () => {
    setEditingEntry(undefined)
    setEditorOpen(true)
  }

  const handleEditEntry = (entry: DiaryEntry) => {
    setEditingEntry(entry)
    setEditorOpen(true)
  }

  const handleViewEntry = (entryId: string) => {
    const entry = getEntry(entryId)
    if (entry) {
      handleEditEntry(entry)
    }
  }

  const handleSave = () => {
    setRefreshKey(k => k + 1)
    checkAchievements()
    showToast('Entry saved successfully!', 'success')
  }

  const handleLogout = () => {
    onLogout()
  }

  const toggleDarkMode = () => {
    setIsDark(!isDark)
    document.documentElement.classList.toggle('dark')
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-secondary via-background to-muted ${isDark ? 'dark' : ''}`}>
      <ParticlesBackground count={15} />
      <Confetti isActive={showConfetti} onComplete={() => setShowConfetti(false)} />
      
      {/* Sidebar - positioned absolutely so it doesn't affect layout */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="min-h-screen relative">
        {/* Main content */}
        <main className="w-full">
          {/* Header */}
          <motion.header
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="sticky top-0 z-30 glass border-b border-border/50 mx-3 mt-3 rounded-xl"
          >
            <div className="px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="w-5 h-5" />
                </Button>
                
                <div>
                  <h1 className="text-lg font-serif font-semibold gradient-text">
                    Velvet Journal
                  </h1>
                  <p className="text-xs text-muted-foreground hidden sm:block">
                    {new Date().toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleDarkMode}
                  className="text-muted-foreground"
                >
                  {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </Button>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Settings className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="glass">
                    <DropdownMenuItem onClick={toggleDarkMode}>
                      {isDark ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
                      {isDark ? 'Light Mode' : 'Dark Mode'}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                      <LogOut className="w-4 h-4 mr-2" />
                      Lock Journal
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </motion.header>
          
          {/* Content area */}
          <div className="px-4 md:px-6 py-4 pb-24 max-w-5xl mx-auto">
            {/* On This Day memories */}
            <OnThisDay onViewEntry={handleViewEntry} />
            
            {/* Entries list */}
            <EntriesList 
              onEdit={handleEditEntry} 
              refreshKey={refreshKey}
            />
          </div>
        </main>
      </div>
      
      {/* Floating action button */}
      <FloatingActionButton onNewEntry={handleNewEntry} />
      
      {/* Entry editor modal */}
      <EntryEditor
        entry={editingEntry}
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    </div>
  )
}

export function Dashboard(props: DashboardProps) {
  return (
    <ToastProvider>
      <DashboardContent {...props} />
    </ToastProvider>
  )
}
