'use client'

import { useEffect, useState } from 'react'
import { Star, Sparkles, Heart } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const messages = [
  { text: '대단해요!', sub: 'Amazing!' },
  { text: '최고예요!', sub: 'The best!' },
  { text: '잘했어요!', sub: 'Well done!' },
  { text: '완벽해요!', sub: 'Perfect!' },
  { text: '멋져요!', sub: 'Awesome!' },
  { text: '천재예요!', sub: 'Genius!' },
  { text: '화이팅!', sub: 'Keep going!' },
]

export function SuccessMessage({ show }: { show: boolean }) {
  const [message, setMessage] = useState(messages[0])

  useEffect(() => {
    if (show) {
      setMessage(messages[Math.floor(Math.random() * messages.length)])
    }
  }, [show])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 flex items-center justify-center z-40 pointer-events-none"
        >
          <div className="relative animate-bounce-in">
            {/* Background glow effect */}
            <div className="absolute inset-0 bg-sunny/40 rounded-full blur-3xl scale-150" />

            {/* Floating decorative icons */}
            <Star className="absolute -top-8 -left-8 w-10 h-10 text-sunny fill-sunny animate-wiggle drop-shadow-md" />
            <Heart className="absolute -top-6 -right-10 w-8 h-8 text-pink fill-pink animate-wiggle drop-shadow-md" style={{ animationDelay: '0.1s' }} />
            <Sparkles className="absolute -bottom-6 -left-6 w-8 h-8 text-sky animate-wiggle drop-shadow-md" style={{ animationDelay: '0.2s' }} />
            <Star className="absolute -bottom-8 -right-8 w-9 h-9 text-mint fill-mint animate-wiggle drop-shadow-md" style={{ animationDelay: '0.3s' }} />

            {/* Main message card */}
            <div className="relative bg-card px-12 py-8 rounded-[2rem] shadow-2xl text-center border-4 border-sunny/30">
              <p className="text-5xl md:text-6xl font-extrabold text-pink mb-2">
                {message.text}
              </p>
              <p className="text-muted-foreground font-bold text-xl">
                {message.sub}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
