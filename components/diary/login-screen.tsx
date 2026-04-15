'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Unlock, Eye, EyeOff, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ParticlesBackground } from './particles-background'
import { QuoteTypewriter } from './typewriter'
import { QUOTES } from '@/lib/diary-types'
import { hasPassword, checkPassword, setPassword } from '@/lib/diary-store'

interface LoginScreenProps {
  onUnlock: () => void
}

export function LoginScreen({ onUnlock }: LoginScreenProps) {
  const [password, setPasswordValue] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isNewUser, setIsNewUser] = useState(false)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isUnlocking, setIsUnlocking] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setIsNewUser(!hasPassword())
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (isNewUser) {
      if (password.length < 4) {
        setError('Password must be at least 4 characters')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        return
      }
      setPassword(password)
    } else {
      if (!checkPassword(password)) {
        setError('Incorrect password')
        return
      }
    }

    setIsUnlocking(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    onUnlock()
  }

  const getPasswordStrength = () => {
    if (password.length === 0) return 0
    let strength = 0
    if (password.length >= 4) strength += 25
    if (password.length >= 8) strength += 25
    if (/[A-Z]/.test(password)) strength += 25
    if (/[0-9!@#$%^&*]/.test(password)) strength += 25
    return strength
  }

  const strengthColor = () => {
    const strength = getPasswordStrength()
    if (strength <= 25) return 'bg-destructive'
    if (strength <= 50) return 'bg-amber-500'
    if (strength <= 75) return 'bg-blue-500'
    return 'bg-green-500'
  }

  if (!mounted) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-secondary via-background to-muted flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-secondary via-background to-muted flex items-center justify-center overflow-hidden">
      <ParticlesBackground count={40} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-sm px-4"
      >
        {/* Glass card */}
        <div className="glass rounded-2xl p-6 md:p-8 mx-4">
          {/* Lock icon */}
          <motion.div
            className="flex justify-center mb-6"
            animate={isUnlocking ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
            transition={{ duration: 0.5 }}
          >
            <div className={`relative w-16 h-16 rounded-full flex items-center justify-center ${isUnlocking ? 'bg-green-500/20' : 'rose-gradient'}`}>
              <AnimatePresence mode="wait">
                {isUnlocking ? (
                  <motion.div
                    key="unlocked"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                  >
                    <Unlock className="w-8 h-8 text-green-500" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="locked"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0, rotate: 180 }}
                    className="animate-pulse-glow rounded-full"
                  >
                    <Lock className="w-8 h-8 text-primary-foreground" />
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* Sparkle effects */}
              <motion.div
                className="absolute -top-1 -right-1"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="w-5 h-5 text-gold" />
              </motion.div>
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-5"
          >
            <h1 className="text-2xl md:text-3xl font-serif gradient-text font-semibold mb-2 tracking-wide">
              Velvet Journal
            </h1>
            <p className="text-muted-foreground font-sans text-base">
              {isNewUser ? 'Create your private sanctuary' : 'Welcome back, beautiful soul'}
            </p>
          </motion.div>

          {/* Quote */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-5 min-h-[70px]"
          >
            <QuoteTypewriter quotes={QUOTES} interval={10000} />
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder={isNewUser ? 'Create a password' : 'Enter your password'}
                value={password}
                onChange={(e) => setPasswordValue(e.target.value)}
                className="h-12 pr-12 bg-background/50 border-border/50 focus:border-primary rounded-xl text-foreground placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {/* Password strength meter for new users */}
            {isNewUser && password.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2"
              >
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full ${strengthColor()} rounded-full`}
                    initial={{ width: 0 }}
                    animate={{ width: `${getPasswordStrength()}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Password strength: {getPasswordStrength() <= 25 ? 'Weak' : getPasswordStrength() <= 50 ? 'Fair' : getPasswordStrength() <= 75 ? 'Good' : 'Strong'}
                </p>
              </motion.div>
            )}

            {/* Confirm password for new users */}
            {isNewUser && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-12 bg-background/50 border-border/50 focus:border-primary rounded-xl text-foreground placeholder:text-muted-foreground"
                />
              </motion.div>
            )}

            {/* Error message */}
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-destructive text-sm text-center"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Submit button */}
            <Button
              type="submit"
              disabled={isUnlocking}
              className="w-full h-12 rose-gradient text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-all duration-300 shadow-glow"
            >
              {isUnlocking ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-5 h-5" />
                </motion.div>
              ) : (
                isNewUser ? 'Begin Your Journey' : 'Unlock Journal'
              )}
            </Button>
          </motion.form>

          {/* Skip password option for demo */}
          {!isNewUser && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              onClick={() => onUnlock()}
              className="w-full mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Continue without password
            </motion.button>
          )}
        </div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center mt-6 text-sm text-muted-foreground/60"
        >
          Your thoughts are safe with us
        </motion.p>
      </motion.div>
    </div>
  )
}
