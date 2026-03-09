'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ConfettiPiece {
  id: number
  left: number
  color: string
  delay: number
  shape: 'circle' | 'square' | 'star' | 'heart'
  size: number
  rotation: number
}

const colors = ['#FF6B9D', '#7DD3FC', '#6EE7B7', '#FBBF24', '#C4B5FD', '#F472B6']

export function Confetti({ show }: { show: boolean }) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([])

  useEffect(() => {
    if (show) {
      const newPieces: ConfettiPiece[] = []
      for (let i = 0; i < 50; i++) {
        newPieces.push({
          id: i,
          left: Math.random() * 100,
          color: colors[Math.floor(Math.random() * colors.length)],
          delay: Math.random() * 0.3,
          shape: ['circle', 'square', 'star', 'heart'][Math.floor(Math.random() * 4)] as 'circle' | 'square' | 'star' | 'heart',
          size: 10 + Math.random() * 16,
          rotation: Math.random() * 360,
        })
      }
      setPieces(newPieces)

      const timer = setTimeout(() => {
        setPieces([])
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [show])

  return (
    <AnimatePresence>
      {pieces.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {pieces.map((piece) => (
            <motion.div
              key={piece.id}
              className="absolute"
              style={{
                left: `${piece.left}%`,
              }}
              initial={{ 
                y: -50, 
                opacity: 1, 
                rotate: 0,
                scale: 0 
              }}
              animate={{ 
                y: typeof window !== 'undefined' ? window.innerHeight + 100 : 800, 
                opacity: [1, 1, 0],
                rotate: piece.rotation + 720,
                scale: [0, 1.2, 1, 0.8]
              }}
              transition={{
                duration: 2.5 + Math.random(),
                delay: piece.delay,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
            >
              {piece.shape === 'circle' && (
                <div
                  className="rounded-full shadow-md"
                  style={{
                    width: piece.size,
                    height: piece.size,
                    backgroundColor: piece.color,
                  }}
                />
              )}
              {piece.shape === 'square' && (
                <div
                  className="rounded-md shadow-md"
                  style={{
                    width: piece.size,
                    height: piece.size,
                    backgroundColor: piece.color,
                  }}
                />
              )}
              {piece.shape === 'star' && (
                <svg
                  width={piece.size}
                  height={piece.size}
                  viewBox="0 0 24 24"
                  fill={piece.color}
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              )}
              {piece.shape === 'heart' && (
                <svg
                  width={piece.size}
                  height={piece.size}
                  viewBox="0 0 24 24"
                  fill={piece.color}
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  )
}
