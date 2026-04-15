'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LoginScreen } from '@/components/diary/login-screen'
import { Dashboard } from '@/components/diary/dashboard'

export default function DiaryApp() {
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if already unlocked in this session
    const unlocked = sessionStorage.getItem('diary-unlocked')
    if (unlocked === 'true') {
      setIsUnlocked(true)
    }
    setIsLoading(false)
  }, [])

  const handleUnlock = () => {
    sessionStorage.setItem('diary-unlocked', 'true')
    setIsUnlocked(true)
  }

  const handleLogout = () => {
    sessionStorage.removeItem('diary-unlocked')
    setIsUnlocked(false)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-secondary via-background to-muted flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0],
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-16 h-16 mx-auto mb-4 rounded-full rose-gradient flex items-center justify-center"
          >
            <svg 
              viewBox="0 0 24 24" 
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </motion.div>
          <h2 className="text-xl font-serif gradient-text">Loading your journal...</h2>
        </motion.div>
      </div>
    )
  }

  return (
    <AnimatePresence mode="wait">
      {isUnlocked ? (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Dashboard onLogout={handleLogout} />
        </motion.div>
      ) : (
        <motion.div
          key="login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <LoginScreen onUnlock={handleUnlock} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
