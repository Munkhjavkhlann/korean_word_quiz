'use client'

import { useState, useEffect } from 'react'
import { ClientLayout } from '@/components/client-layout'
import { useLanguage } from '@/lib/language-context'
import { MagneticButton, MagneticDiv } from '@/components/magnetic-button'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Medal, Star, Flame, Home, RotateCcw, Crown, Award } from 'lucide-react'

interface LeaderboardEntry {
  id: number
  name: string
  streak: number
  created_at: string
}

const medalColors = [
  { bg: 'bg-amber-400', text: 'text-white', glow: 'shadow-amber-300' },
  { bg: 'bg-slate-400', text: 'text-white', glow: 'shadow-slate-300' },
  { bg: 'bg-amber-700', text: 'text-white', glow: 'shadow-amber-600' },
]

function LeaderboardContent() {
  const { t } = useLanguage()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLeaderboard()
  }, [])

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/leaderboard')
      const data = await res.json()
      if (Array.isArray(data)) {
        setEntries(data)
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankIcon = (index: number) => {
    if (index === 0) return <Crown className="w-6 h-6 text-amber-500 fill-amber-400" />
    if (index === 1) return <Medal className="w-6 h-6 text-slate-400 fill-slate-300" />
    if (index === 2) return <Medal className="w-6 h-6 text-amber-700 fill-amber-600" />
    return <span className="w-6 h-6 flex items-center justify-center text-sm font-bold text-slate-500">#{index + 1}</span>
  }

  const getMedalClass = (index: number) => {
    if (index < 3) return medalColors[index]
    return { bg: 'bg-purple-100', text: 'text-slate-700', glow: 'shadow-purple-200' }
  }

  return (
    <div className="space-y-6 pb-4 px-4">
      {/* Header */}
      <motion.div
        className="text-center space-y-3"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="inline-flex items-center justify-center gap-3">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Trophy className="w-8 h-8 text-amber-500 fill-amber-400" />
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground">Leaderboard</h1>
          <motion.div
            animate={{ rotate: [0, -15, 15, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.2 }}
          >
            <Trophy className="w-8 h-8 text-amber-500 fill-amber-400" />
          </motion.div>
        </div>
        <p className="text-muted-foreground text-lg">Top streaks of all time!</p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 rounded-full">
          <Flame className="w-4 h-4 text-orange-500" />
          <p className="text-sm font-bold text-slate-700">
            {entries.length} players
          </p>
        </div>
      </motion.div>

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-40 gap-4">
          <motion.div
            className="w-14 h-14 border-4 border-pink border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-muted-foreground font-medium">Loading leaderboard...</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-amber-100 rounded-full flex items-center justify-center">
            <Trophy className="w-12 h-12 text-amber-500" />
          </div>
          <p className="text-muted-foreground font-medium text-lg">No entries yet!</p>
          <p className="text-sm text-muted-foreground mt-2">Get a streak of 5+ to get on the board</p>
        </div>
      ) : (
        <>
          {/* Top 3 podium */}
          <div className="flex items-end justify-center gap-3 md:gap-4 pt-4">
            {/* 2nd place */}
            <motion.div
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="w-16 md:w-20 h-20 md:h-24 bg-slate-400 rounded-t-2xl flex items-center justify-center shadow-lg">
                <Medal className="w-8 md:w-10 h-8 md:h-10 text-white fill-slate-300" />
              </div>
              <div className="w-16 md:w-20 bg-slate-300 rounded-b-xl p-2 text-center shadow-md">
                <p className="font-bold text-xs md:text-sm text-slate-700 truncate">{entries[1]?.name || '-'}</p>
                <p className="text-lg md:text-2xl font-extrabold text-slate-800">{entries[1]?.streak || 0}</p>
              </div>
            </motion.div>

            {/* 1st place */}
            <motion.div
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Crown className="w-8 md:w-10 h-8 md:h-10 text-amber-500 fill-amber-400 mx-auto mb-1" />
              </motion.div>
              <div className="w-20 md:w-24 h-24 md:h-28 bg-amber-400 rounded-t-2xl flex items-center justify-center shadow-lg">
                <Trophy className="w-10 md:w-12 h-10 md:h-12 text-white fill-amber-300" />
              </div>
              <div className="w-20 md:w-24 bg-amber-300 rounded-b-xl p-2 text-center shadow-md">
                <p className="font-bold text-sm md:text-base text-amber-900 truncate">{entries[0]?.name || '-'}</p>
                <p className="text-xl md:text-3xl font-extrabold text-amber-900">{entries[0]?.streak || 0}</p>
              </div>
            </motion.div>

            {/* 3rd place */}
            <motion.div
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="w-16 md:w-20 h-16 md:h-20 bg-amber-700 rounded-t-2xl flex items-center justify-center shadow-lg">
                <Medal className="w-7 md:w-9 h-7 md:h-9 text-white fill-amber-600" />
              </div>
              <div className="w-16 md:w-20 bg-amber-600 rounded-b-xl p-2 text-center shadow-md">
                <p className="font-bold text-xs md:text-sm text-amber-100 truncate">{entries[2]?.name || '-'}</p>
                <p className="text-lg md:text-2xl font-extrabold text-amber-100">{entries[2]?.streak || 0}</p>
              </div>
            </motion.div>
          </div>

          {/* Rest of the leaderboard */}
          <div className="space-y-3 pt-4">
            <AnimatePresence>
              {entries.slice(3).map((entry, index) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <MagneticDiv
                    magneticStrength={0.1}
                    hoverScale={1.01}
                    className="cursor-default"
                  >
                    <div className="bg-purple-50 rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-purple-100">
                      <div className="w-10 h-10 bg-purple-200 rounded-xl flex items-center justify-center font-bold text-purple-700 text-lg shrink-0">
                        #{index + 4}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-extrabold text-lg text-slate-800 truncate">{entry.name}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(entry.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 bg-orange-100 px-3 py-1.5 rounded-full">
                        <Flame className="w-4 h-4 text-orange-500 fill-orange-400" />
                        <span className="font-bold text-orange-700">{entry.streak}</span>
                      </div>
                    </div>
                  </MagneticDiv>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* Navigation buttons */}
      <div className="flex gap-3 pt-4">
        <MagneticButton
          onClick={() => window.location.href = '/quiz'}
          className="flex-1 h-14 text-lg font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 bg-[#FF6B9D] text-white"
          magneticStrength={0.2}
        >
          <RotateCcw className="w-5 h-5" />
          Play Quiz
        </MagneticButton>
        <MagneticButton
          onClick={() => window.location.href = '/'}
          className="flex-1 h-14 text-lg font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 bg-[#7DD3FC] text-slate-800"
          magneticStrength={0.2}
        >
          <Home className="w-5 h-5" />
          Home
        </MagneticButton>
      </div>

      {/* Decorative elements */}
      <motion.div
        className="flex justify-center gap-3 pt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <motion.div
          className="w-3 h-3 rounded-full bg-pink"
          animate={{ y: [-3, 3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse' }}
        />
        <motion.div
          className="w-3 h-3 rounded-lg bg-sky rotate-45"
          animate={{ y: [3, -3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', delay: 0.2 }}
        />
        <motion.div
          className="w-3 h-3 rounded-full bg-mint"
          animate={{ y: [-3, 3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', delay: 0.4 }}
        />
        <motion.div
          className="w-3 h-3 rounded-lg bg-sunny rotate-45"
          animate={{ y: [3, -3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', delay: 0.6 }}
        />
        <motion.div
          className="w-3 h-3 rounded-full bg-lavender"
          animate={{ y: [-3, 3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', delay: 0.8 }}
        />
      </motion.div>
    </div>
  )
}

export default function LeaderboardPage() {
  return (
    <ClientLayout>
      <LeaderboardContent />
    </ClientLayout>
  )
}
