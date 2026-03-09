'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Sparkles, BookOpen, PlusCircle, Star, Heart } from 'lucide-react'
import { ClientLayout } from '@/components/client-layout'
import { useLanguage } from '@/lib/language-context'
import { MagneticButton } from '@/components/magnetic-button'
import { motion } from 'framer-motion'

function FloatingBubbles() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full opacity-60"
          style={{
            left: `${10 + i * 12}%`,
            bottom: '-20px',
            width: `${20 + (i % 3) * 15}px`,
            height: `${20 + (i % 3) * 15}px`,
            background: ['#FFE4EC', '#E0F7FA', '#FDE68A', '#C4B5FD', '#A7F3D0'][i % 5],
          }}
          animate={{
            y: [0, -400, -800],
            x: [0, Math.sin(i) * 30, 0],
            opacity: [0.6, 0.8, 0],
          }}
          transition={{
            duration: 5 + i * 0.5,
            delay: i * 0.8,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

function CuteCharacter() {
  return (
    <motion.div 
      className="relative w-56 h-56 md:w-72 md:h-72 mx-auto"
      initial={{ scale: 0, rotate: -10 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
    >
      {/* Floating sparkles around character */}
      <motion.div 
        className="absolute -top-4 -left-4"
        animate={{ y: [-5, 5], rotate: [0, 15, 0] }}
        transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
      >
        <Star className="w-6 h-6 text-sunny fill-sunny" />
      </motion.div>
      <motion.div 
        className="absolute -top-2 -right-6"
        animate={{ y: [5, -5], rotate: [0, -15, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, repeatType: 'reverse', delay: 0.5 }}
      >
        <Star className="w-5 h-5 text-pink fill-pink" />
      </motion.div>
      <motion.div 
        className="absolute bottom-8 -left-8"
        animate={{ y: [-3, 3], scale: [1, 1.1, 1] }}
        transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse', delay: 1 }}
      >
        <Heart className="w-5 h-5 text-sky fill-sky" />
      </motion.div>
      <motion.div 
        className="absolute bottom-12 -right-6"
        animate={{ y: [3, -3], rotate: [0, 10, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, repeatType: 'reverse', delay: 0.7 }}
      >
        <Star className="w-4 h-4 text-mint fill-mint" />
      </motion.div>
      
      {/* Main character SVG */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-lg">
          {/* Body/Face circle */}
          <circle cx="100" cy="105" r="75" fill="#FFE4EC" />
          <circle cx="100" cy="105" r="70" fill="#FFFBFC" />
          
          {/* Ears */}
          <ellipse cx="45" cy="55" rx="20" ry="25" fill="#FFE4EC" />
          <ellipse cx="45" cy="55" rx="15" ry="20" fill="#FFDAE4" />
          <ellipse cx="155" cy="55" rx="20" ry="25" fill="#FFE4EC" />
          <ellipse cx="155" cy="55" rx="15" ry="20" fill="#FFDAE4" />
          
          {/* Blush circles */}
          <ellipse cx="55" cy="115" rx="15" ry="10" fill="#FFBCD9" opacity="0.7" />
          <ellipse cx="145" cy="115" rx="15" ry="10" fill="#FFBCD9" opacity="0.7" />
          
          {/* Eyes */}
          <ellipse cx="70" cy="95" rx="12" ry="15" fill="#4A3728" />
          <ellipse cx="130" cy="95" rx="12" ry="15" fill="#4A3728" />
          {/* Eye shine */}
          <circle cx="74" cy="90" r="5" fill="white" />
          <circle cx="134" cy="90" r="5" fill="white" />
          <circle cx="68" cy="97" r="2" fill="white" />
          <circle cx="128" cy="97" r="2" fill="white" />
          
          {/* Cute smile */}
          <path d="M 75 130 Q 100 155 125 130" stroke="#4A3728" strokeWidth="4" fill="none" strokeLinecap="round" />
          
          {/* Waving hand */}
          <motion.g 
            style={{ originX: '165px', originY: '140px' }}
            animate={{ rotate: [-10, 20, -10] }}
            transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ellipse cx="170" cy="145" rx="18" ry="12" fill="#FFE4EC" />
            <ellipse cx="170" cy="145" rx="14" ry="9" fill="#FFFBFC" />
          </motion.g>
          
          {/* Korean greeting */}
          <text x="100" y="185" textAnchor="middle" fill="#FF6B9D" fontSize="18" fontWeight="bold" className="font-sans">
            안녕!
          </text>
        </svg>
      </motion.div>
    </motion.div>
  )
}

function HomeContent() {
  const { t } = useLanguage()
  const [wordCount, setWordCount] = useState<number | null>(null)
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
    fetch('/api/words')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setWordCount(data.length)
        }
      })
      .catch(console.error)
  }, [])
  
  if (!mounted) return null
  
  return (
    <div className="relative flex flex-col items-center justify-center min-h-[80vh] gap-6 overflow-hidden">
      <FloatingBubbles />
      
      {/* Cute animated character */}
      <CuteCharacter />
      
      {/* Welcome text */}
      <motion.div 
        className="text-center space-y-3 relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h1 className="text-3xl md:text-5xl font-extrabold text-foreground">
          {t('appTitle')}
        </h1>
        <p className="text-muted-foreground text-lg md:text-xl font-medium">
          {t('welcomeMessage')}
        </p>
        {wordCount !== null && (
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 bg-sunny/40 rounded-full"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
          >
            <Star className="w-4 h-4 text-amber-600 fill-amber-500" />
            <span className="text-sm font-bold text-foreground">
              {t('totalWords')}: {wordCount}
            </span>
            <Star className="w-4 h-4 text-amber-600 fill-amber-500" />
          </motion.div>
        )}
      </motion.div>
      
      {/* Action buttons with magnetic effect */}
      <motion.div 
        className="flex flex-col gap-4 w-full max-w-xs relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Link href="/quiz" className="w-full">
          <MagneticButton 
            className="w-full h-16 text-xl font-bold rounded-3xl bg-[#FF6B9D] text-white shadow-lg flex items-center justify-center gap-2"
            magneticStrength={0.3}
            hoverScale={1.05}
          >
            <Sparkles className="w-6 h-6" />
            {t('startQuiz')}
          </MagneticButton>
        </Link>
        
        <Link href="/words" className="w-full">
          <MagneticButton 
            className="w-full h-14 text-lg font-bold rounded-2xl bg-[#7DD3FC] text-slate-800 shadow-md flex items-center justify-center gap-2"
            magneticStrength={0.3}
            hoverScale={1.05}
          >
            <BookOpen className="w-5 h-5" />
            {t('viewWords')}
          </MagneticButton>
        </Link>
        
        <Link href="/add" className="w-full">
          <MagneticButton 
            className="w-full h-14 text-lg font-bold rounded-2xl bg-[#6EE7B7] text-slate-800 shadow-md flex items-center justify-center gap-2"
            magneticStrength={0.3}
            hoverScale={1.05}
          >
            <PlusCircle className="w-5 h-5" />
            {t('addWord')}
          </MagneticButton>
        </Link>
      </motion.div>
      
      {/* Decorative shapes */}
      <motion.div 
        className="absolute top-16 left-4 w-8 h-8 bg-lavender rounded-full opacity-70"
        animate={{ y: [-10, 10], rotate: [0, 180] }}
        transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse' }}
      />
      <motion.div 
        className="absolute top-28 right-6 w-6 h-6 bg-sunny rounded-lg rotate-45 opacity-70"
        animate={{ y: [10, -10], rotate: [45, 90] }}
        transition={{ duration: 3.5, repeat: Infinity, repeatType: 'reverse', delay: 0.5 }}
      />
      <motion.div 
        className="absolute bottom-40 left-6 w-10 h-10 bg-mint rounded-2xl opacity-60"
        animate={{ y: [-5, 15], rotate: [0, 15] }}
        transition={{ duration: 4.5, repeat: Infinity, repeatType: 'reverse', delay: 1 }}
      />
      <motion.div 
        className="absolute bottom-28 right-4 w-5 h-5 bg-pink rounded-full opacity-70"
        animate={{ y: [5, -15], scale: [1, 1.2, 1] }}
        transition={{ duration: 3, repeat: Infinity, repeatType: 'reverse', delay: 1.5 }}
      />
    </div>
  )
}

export default function HomePage() {
  return (
    <ClientLayout>
      <HomeContent />
    </ClientLayout>
  )
}
