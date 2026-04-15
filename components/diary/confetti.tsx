'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ConfettiPiece {
  id: number
  x: number
  color: string
  delay: number
  rotation: number
  scale: number
}

export function Confetti({ isActive, onComplete }: { isActive: boolean; onComplete?: () => void }) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([])

  useEffect(() => {
    if (isActive) {
      const colors = [
        'oklch(0.65 0.2 10)',
        'oklch(0.7 0.15 300)',
        'oklch(0.8 0.15 85)',
        'oklch(0.6 0.18 350)',
        'oklch(0.75 0.12 320)',
      ]
      
      const newPieces = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.5,
        rotation: Math.random() * 360,
        scale: 0.5 + Math.random() * 0.5,
      }))
      
      setPieces(newPieces)
      
      const timer = setTimeout(() => {
        setPieces([])
        onComplete?.()
      }, 3000)
      
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {pieces.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {pieces.map((piece) => (
            <motion.div
              key={piece.id}
              initial={{ 
                x: `${piece.x}vw`, 
                y: '-10vh',
                rotate: 0,
                opacity: 1,
                scale: piece.scale,
              }}
              animate={{ 
                y: '110vh',
                rotate: piece.rotation + 720,
                opacity: [1, 1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: 2.5 + Math.random(),
                delay: piece.delay,
                ease: 'easeIn',
              }}
              className="absolute w-3 h-3"
              style={{ backgroundColor: piece.color }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  )
}
