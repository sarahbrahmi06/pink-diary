'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface TypewriterProps {
  text: string
  speed?: number
  delay?: number
  className?: string
  onComplete?: () => void
}

export function Typewriter({ 
  text, 
  speed = 50, 
  delay = 0, 
  className = '',
  onComplete 
}: TypewriterProps) {
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  useEffect(() => {
    setDisplayedText('')
    setIsTyping(false)
    
    const startTimeout = setTimeout(() => {
      setIsTyping(true)
      let currentIndex = 0
      
      const intervalId = setInterval(() => {
        if (currentIndex < text.length) {
          setDisplayedText(text.slice(0, currentIndex + 1))
          currentIndex++
        } else {
          clearInterval(intervalId)
          setIsTyping(false)
          onComplete?.()
        }
      }, speed)
      
      return () => clearInterval(intervalId)
    }, delay)
    
    return () => clearTimeout(startTimeout)
  }, [text, speed, delay, onComplete])

  return (
    <span className={className}>
      {displayedText}
      <AnimatePresence>
        {isTyping && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1, repeat: Infinity, repeatType: 'reverse' }}
            className="inline-block w-0.5 h-5 bg-primary ml-0.5 align-middle"
          />
        )}
      </AnimatePresence>
    </span>
  )
}

interface QuoteTypewriterProps {
  quotes: Array<{ text: string; author: string }>
  interval?: number
}

export function QuoteTypewriter({ quotes, interval = 8000 }: QuoteTypewriterProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => {
      setIsVisible(false)
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % quotes.length)
        setIsVisible(true)
      }, 500)
    }, interval)

    return () => clearInterval(timer)
  }, [quotes.length, interval])

  const currentQuote = quotes[currentIndex]

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p className="text-lg md:text-xl italic text-foreground/80 mb-3 font-serif leading-relaxed">
            <Typewriter text={`"${currentQuote.text}"`} speed={30} />
          </p>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: currentQuote.text.length * 0.03 + 0.5 }}
            className="text-sm text-muted-foreground font-sans"
          >
            — {currentQuote.author}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
