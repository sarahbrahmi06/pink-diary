'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'

interface Particle {
  id: number
  startX: number
  startY: number
  size: number
  duration: number
  delay: number
  type: 'heart' | 'petal' | 'sparkle' | 'circle'
  direction: { x: number; y: number }
}

export function ParticlesBackground({ count = 30 }: { count?: number }) {
  const [mounted, setMounted] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 })

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    setMousePosition({
      x: (e.clientX / window.innerWidth) * 100,
      y: (e.clientY / window.innerHeight) * 100,
    })
  }, [])

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [handleMouseMove])

  const particles = useMemo(() => {
    if (!mounted) return []
    
    return Array.from({ length: count }, (_, i) => {
      const angle = Math.random() * Math.PI * 2
      const speed = Math.random() * 0.5 + 0.3
      return {
        id: i,
        startX: Math.random() * 100,
        startY: Math.random() * 100,
        size: Math.random() * 20 + 10,
        duration: Math.random() * 20 + 15,
        delay: Math.random() * 8,
        type: (['heart', 'petal', 'sparkle', 'circle'] as const)[Math.floor(Math.random() * 4)],
        direction: {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
        },
      }
    })
  }, [count, mounted])

  if (!mounted) return null

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((particle) => {
        // Calculate distance from mouse to determine opacity
        const distanceFromCenter = Math.sqrt(
          Math.pow(particle.startX - 50, 2) + Math.pow(particle.startY - 50, 2)
        )
        const centerFade = Math.min(1, distanceFromCenter / 30)
        
        return (
          <motion.div
            key={particle.id}
            className="absolute"
            style={{
              left: `${particle.startX}%`,
              top: `${particle.startY}%`,
              fontSize: particle.size,
            }}
            animate={{
              x: [
                0,
                particle.direction.x * 200,
                particle.direction.x * 400,
                particle.direction.x * 200,
                0,
              ],
              y: [
                0,
                particle.direction.y * 200,
                particle.direction.y * 400,
                particle.direction.y * 200,
                0,
              ],
              opacity: [
                0.15 * centerFade,
                0.4 * centerFade,
                0.5 * centerFade,
                0.4 * centerFade,
                0.15 * centerFade,
              ],
              rotate: [0, 90, 180, 270, 360],
              scale: [0.8, 1.1, 1, 1.1, 0.8],
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <ParticleIcon type={particle.type} />
          </motion.div>
        )
      })}
      
      {/* Additional ambient glow orbs that move slowly */}
      <motion.div
        className="absolute w-96 h-96 rounded-full bg-primary/10 blur-3xl"
        animate={{
          x: [0, 100, 50, -50, 0],
          y: [0, 50, 100, 50, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ left: '10%', top: '20%' }}
      />
      <motion.div
        className="absolute w-80 h-80 rounded-full bg-accent/10 blur-3xl"
        animate={{
          x: [0, -80, -40, 40, 0],
          y: [0, 60, 120, 60, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ right: '15%', bottom: '25%' }}
      />
      <motion.div
        className="absolute w-64 h-64 rounded-full bg-gold/8 blur-3xl"
        animate={{
          x: [0, 60, 30, -30, 0],
          y: [0, -40, -80, -40, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ left: '50%', top: '60%' }}
      />
    </div>
  )
}

function ParticleIcon({ type }: { type: 'heart' | 'petal' | 'sparkle' | 'circle' }) {
  switch (type) {
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-primary/50">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      )
    case 'petal':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-accent/40">
          <ellipse cx="12" cy="8" rx="4" ry="8" />
        </svg>
      )
    case 'sparkle':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-gold/50">
          <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
        </svg>
      )
    case 'circle':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-primary/30">
          <circle cx="12" cy="12" r="8" />
        </svg>
      )
  }
}
