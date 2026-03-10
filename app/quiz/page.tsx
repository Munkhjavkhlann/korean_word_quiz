'use client'

import { useState, useEffect, useCallback } from 'react'
import { ClientLayout } from '@/components/client-layout'
import { useLanguage } from '@/lib/language-context'
import { Input } from '@/components/ui/input'
import { PhysicsConfetti } from '@/components/physics-confetti'
import { SuccessMessage } from '@/components/success-message'
import { MagneticButton, MagneticDiv } from '@/components/magnetic-button'
import { motion, AnimatePresence } from 'framer-motion'
import { Keyboard, Grid3X3, RefreshCw, Trophy, Star, Zap, Heart, Volume2, Flame, Award, Home, RotateCcw } from 'lucide-react'
import type { KoreanWord } from '@/lib/db'

type QuizMode = 'select' | 'typing' | 'choice' | 'gameover' | 'leaderboard'

interface QuizData {
  question: KoreanWord
  options: string[]
  correctIndex: number
}

const optionColors = [
  { bg: 'bg-[#FF6B9D]', text: 'text-white', hover: 'hover:bg-[#ff5a90]' },
  { bg: 'bg-[#7DD3FC]', text: 'text-slate-800', hover: 'hover:bg-[#67cbfc]' },
  { bg: 'bg-[#6EE7B7]', text: 'text-slate-800', hover: 'hover:bg-[#5ee0ab]' },
  { bg: 'bg-[#FDE68A]', text: 'text-slate-800', hover: 'hover:bg-[#fce07a]' },
]

function QuizContent() {
  const { t } = useLanguage()
  const [mode, setMode] = useState<QuizMode>('select')
  const [quizData, setQuizData] = useState<QuizData | null>(null)
  const [loading, setLoading] = useState(false)
  const [answer, setAnswer] = useState('')
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [seenWordIds, setSeenWordIds] = useState<number[]>([])
  const [finalStreak, setFinalStreak] = useState(0)
  const [showFireEffect, setShowFireEffect] = useState(false)
  const [playerName, setPlayerName] = useState('')
  const [submittingLeaderboard, setSubmittingLeaderboard] = useState(false)
  const [leaderboardSubmitted, setLeaderboardSubmitted] = useState(false)
  const [leftConfetti, setLeftConfetti] = useState(false)
  const [rightConfetti, setRightConfetti] = useState(false)

  const fetchQuiz = useCallback(async (excludeIds: number[] = []) => {
    setLoading(true)
    setShowResult(false)
    setAnswer('')
    setSelectedOption(null)
    setShowConfetti(false)
    // Don't clear success message here - let it stay visible during loading

    try {
      const excludeParam = excludeIds.length > 0 ? `?excludeIds=${excludeIds.join(',')}` : ''
      const res = await fetch(`/api/quiz${excludeParam}`)
      const data = await res.json()
      if (data.question) {
        setQuizData(data)
        // Clear success message after new question has loaded
        setShowSuccess(false)
      }
    } catch (error) {
      console.error('Error fetching quiz:', error)
      setShowSuccess(false)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (mode === 'typing' || mode === 'choice') {
      fetchQuiz()
    }
  }, [mode, fetchQuiz])

  useEffect(() => {
    if (streak >= 10 && !showFireEffect) {
      setShowFireEffect(true)
      setTimeout(() => setShowFireEffect(false), 2000)
    }
  }, [streak, showFireEffect])

  const speakWord = (korean: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(korean)
      utterance.lang = 'ko-KR'
      utterance.rate = 0.8
      speechSynthesis.speak(utterance)
    }
  }

  const handleSubmit = (selectedIndex?: number) => {
    if (!quizData) return

    let correct = false

    if (mode === 'typing') {
      correct = answer.trim().toLowerCase() === quizData.question.english.toLowerCase()
    } else if (mode === 'choice') {
      // Use the passed index or the selectedOption state
      const indexToCheck = selectedIndex !== undefined ? selectedIndex : selectedOption
      if (indexToCheck !== null) {
        correct = indexToCheck === quizData.correctIndex
      }
    }

    setIsCorrect(correct)
    setShowResult(true)

    if (correct) {
      const newStreak = streak + 1
      const currentWordId = quizData.question.id
      setScore(prev => prev + 1)
      setStreak(newStreak)
      setShowConfetti(true)
      setShowSuccess(true)
      setSeenWordIds(prev => [...prev, currentWordId])

      // Trigger side confetti
      setLeftConfetti(true)
      setRightConfetti(true)

      // Clear side confetti after a bit, but keep success message up while loading
      setTimeout(() => {
        setLeftConfetti(false)
        setRightConfetti(false)
      }, 800)

      // Then fetch next question - success message will stay visible during loading
      setTimeout(() => {
        fetchQuiz([...seenWordIds, currentWordId])
      }, 1200)
    } else {
      setFinalStreak(streak)
      setStreak(0)
      setSeenWordIds([])
      setTimeout(() => {
        setMode('gameover')
      }, 1000)
    }
  }

  const handleOptionClick = (index: number) => {
    if (showResult) return
    setSelectedOption(index)
    // Auto-submit on option click
    setTimeout(() => {
      setSelectedOption(index)
      setShowResult(false)
    }, 100)
  }

  const handleNext = () => {
    setShowConfetti(false)
    setTimeout(() => {
      fetchQuiz(seenWordIds)
    }, 800)
  }

  const handleRestart = () => {
    setScore(0)
    setStreak(0)
    setSeenWordIds([])
    setFinalStreak(0)
    setLeaderboardSubmitted(false)
    setPlayerName('')
    setMode('select')
  }

  const handleModeSelect = (newMode: 'typing' | 'choice') => {
    setScore(0)
    setStreak(0)
    setSeenWordIds([])
    setFinalStreak(0)
    setLeaderboardSubmitted(false)
    setPlayerName('')
    setMode(newMode)
  }

  const handleSubmitLeaderboard = async () => {
    if (!playerName.trim()) return

    setSubmittingLeaderboard(true)
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: playerName.trim(), streak: finalStreak }),
      })

      if (res.ok) {
        setLeaderboardSubmitted(true)
        setTimeout(() => {
          setMode('select')
          setLeaderboardSubmitted(false)
          setPlayerName('')
          setFinalStreak(0)
        }, 2000)
      }
    } catch (error) {
      console.error('Error submitting to leaderboard:', error)
    } finally {
      setSubmittingLeaderboard(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !showResult && answer.trim()) {
      handleSubmit()
    }
  }

  if (mode === 'select') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-8 px-4">
        {/* Header */}
        <motion.div
          className="text-center space-y-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-center gap-2">
            <motion.div
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Zap className="w-8 h-8 text-amber-500 fill-amber-400" />
            </motion.div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground">{t('selectMode')}</h1>
            <motion.div
              animate={{ rotate: [0, -15, 15, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
            >
              <Zap className="w-8 h-8 text-amber-500 fill-amber-400" />
            </motion.div>
          </div>
          <p className="text-muted-foreground text-lg">{t('welcomeMessage')}</p>
          <p className="text-sm text-muted-foreground">Keep going until you get one wrong!</p>
        </motion.div>

        {/* Mode selection cards */}
        <motion.div
          className="flex flex-col gap-5 w-full max-w-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <MagneticDiv
            className="cursor-pointer"
            magneticStrength={0.2}
            hoverScale={1.03}
          >
            <button
              onClick={() => handleModeSelect('typing')}
              className="w-full group relative overflow-hidden h-28 rounded-3xl bg-[#7DD3FC] shadow-lg transition-all"
            >
              <div className="absolute inset-0 flex items-center justify-center gap-4 text-slate-800">
                <div className="w-16 h-16 bg-white/30 rounded-2xl flex items-center justify-center">
                  <Keyboard className="w-8 h-8" />
                </div>
                <div className="text-left">
                  <p className="text-2xl font-extrabold">{t('typingMode')}</p>
                  <p className="text-sm opacity-70">Type the answer!</p>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/20 rounded-full" />
              <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/20 rounded-full" />
            </button>
          </MagneticDiv>

          <MagneticDiv
            className="cursor-pointer"
            magneticStrength={0.2}
            hoverScale={1.03}
          >
            <button
              onClick={() => handleModeSelect('choice')}
              className="w-full group relative overflow-hidden h-28 rounded-3xl bg-[#FF6B9D] shadow-lg transition-all"
            >
              <div className="absolute inset-0 flex items-center justify-center gap-4 text-white">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Grid3X3 className="w-8 h-8" />
                </div>
                <div className="text-left">
                  <p className="text-2xl font-extrabold">{t('choiceMode')}</p>
                  <p className="text-sm opacity-80">Pick from 4 options!</p>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/20 rounded-full" />
              <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/20 rounded-full" />
            </button>
          </MagneticDiv>
        </motion.div>

        {/* Decorative elements */}
        <motion.div
          className="flex gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <motion.div animate={{ y: [-5, 5] }} transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}>
            <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
          </motion.div>
          <motion.div animate={{ y: [5, -5] }} transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse', delay: 0.3 }}>
            <Heart className="w-6 h-6 text-pink fill-pink" />
          </motion.div>
          <motion.div animate={{ y: [-5, 5] }} transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse', delay: 0.6 }}>
            <Star className="w-6 h-6 text-emerald-500 fill-emerald-400" />
          </motion.div>
        </motion.div>
      </div>
    )
  }

  if (mode === 'gameover') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6 px-4">
        <motion.div
          className="text-center space-y-4"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <motion.div
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 0.5 }}
          >
            <Heart className="w-20 h-20 text-red-500 fill-red-400 mx-auto" />
          </motion.div>
          <h1 className="text-4xl font-extrabold text-foreground">Game Over!</h1>
          <p className="text-muted-foreground text-lg">You got it wrong</p>

          <motion.div
            className="bg-gradient-to-r from-amber-100 to-orange-100 rounded-3xl p-8 shadow-lg"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-center gap-3 mb-2">
              <Flame className="w-8 h-8 text-orange-500 fill-orange-400" />
              <p className="text-5xl font-extrabold text-orange-600">{finalStreak}</p>
              <Flame className="w-8 h-8 text-orange-500 fill-orange-400" />
            </div>
            <p className="text-lg font-bold text-orange-700">Streak Score</p>
          </motion.div>

          {finalStreak >= 5 && !leaderboardSubmitted && (
            <motion.div
              className="space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-center gap-2">
                <Award className="w-6 h-6 text-amber-500 fill-amber-400" />
                <p className="text-sm font-bold text-amber-700">Great streak! Save it to the leaderboard?</p>
              </div>

              <div className="flex gap-3">
                <Input
                  type="text"
                  placeholder="Enter your name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="flex-1 h-12 text-center rounded-xl bg-card font-bold"
                  maxLength={20}
                />
                <MagneticButton
                  onClick={handleSubmitLeaderboard}
                  disabled={!playerName.trim() || submittingLeaderboard}
                  className={`px-6 h-12 font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 ${
                    !playerName.trim() || submittingLeaderboard
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-[#6EE7B7] text-white'
                  }`}
                  magneticStrength={0.2}
                >
                  {submittingLeaderboard ? (
                    <motion.div
                      className="w-5 h-5 border-3 border-current border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                  ) : (
                    'Save'
                  )}
                </MagneticButton>
              </div>
            </motion.div>
          )}

          {leaderboardSubmitted && (
            <motion.div
              className="text-center p-4 bg-emerald-100 rounded-2xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <p className="text-emerald-700 font-bold flex items-center justify-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                Saved to leaderboard!
                <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
              </p>
            </motion.div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4 w-full max-w-sm mx-auto">
            <MagneticButton
              onClick={handleRestart}
              className="h-14 sm:h-16 text-base sm:text-lg font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 bg-[#7DD3FC] text-slate-800"
              magneticStrength={0.2}
            >
              <RotateCcw className="w-5 h-5" />
              Play Again
            </MagneticButton>
            <MagneticButton
              onClick={() => setMode('select')}
              className="h-14 sm:h-16 text-base sm:text-lg font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 bg-[#C4B5FD] text-slate-800"
              magneticStrength={0.2}
            >
              <Home className="w-5 h-5" />
              Home
            </MagneticButton>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center min-h-[70vh] gap-4 md:gap-5 pt-2 px-4">
      <PhysicsConfetti show={showConfetti} />
      <SuccessMessage show={showSuccess} />

      {/* Left confetti */}
      <AnimatePresence>
        {leftConfetti && (
          <motion.div
            className="fixed left-0 top-1/2 -translate-y-1/2 w-20 h-40 pointer-events-none z-50"
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
          >
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full"
                style={{
                  backgroundColor: ['#FF6B9D', '#7DD3FC', '#6EE7B7', '#FDE68A', '#C4B5FD'][i % 5],
                  left: `${i * 8}px`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, 200],
                  rotate: [0, 360],
                  opacity: [1, 0],
                }}
                transition={{ duration: 1.5, delay: i * 0.05 }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right confetti */}
      <AnimatePresence>
        {rightConfetti && (
          <motion.div
            className="fixed right-0 top-1/2 -translate-y-1/2 w-20 h-40 pointer-events-none z-50"
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
          >
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full"
                style={{
                  backgroundColor: ['#FF6B9D', '#7DD3FC', '#6EE7B7', '#FDE68A', '#C4B5FD'][i % 5],
                  right: `${i * 8}px`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, 200],
                  rotate: [0, -360],
                  opacity: [1, 0],
                }}
                transition={{ duration: 1.5, delay: i * 0.05 }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Score and streak */}
      <motion.div
        className="flex items-center gap-2 md:gap-3 flex-wrap justify-center"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2 px-3 md:px-4 py-2 bg-amber-100 rounded-full">
          <Trophy className="w-4 md:w-5 h-4 md:h-5 text-amber-600" />
          <span className="font-bold text-slate-700 text-sm md:text-base">{t('score')}: {score}</span>
        </div>
        <AnimatePresence>
          {streak > 0 && (
            <motion.div
              className={`flex items-center gap-1 px-2 md:px-3 py-2 rounded-full ${
                streak >= 10 ? 'bg-orange-500' : streak >= 5 ? 'bg-pink/50' : 'bg-pink/30'
              }`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              {streak >= 10 ? (
                <Flame className="w-4 md:w-5 h-4 md:h-5 text-white fill-white" />
              ) : (
                <Zap className="w-4 md:w-5 h-4 md:h-5 text-pink fill-pink" />
              )}
              <span className={`font-bold text-sm md:text-base ${streak >= 10 ? 'text-white' : 'text-pink'}`}>
                {streak} streak!
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Fire effect at 10 streak */}
      <AnimatePresence>
        {showFireEffect && (
          <motion.div
            className="fixed inset-0 pointer-events-none z-40 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-8xl md:text-9xl"
              animate={{ scale: [0.5, 1.5, 1], rotate: [-10, 10, -10] }}
              transition={{ duration: 0.8 }}
            >
              🔥
            </motion.div>
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-4xl md:text-6xl"
                style={{
                  left: '50%',
                  top: '50%',
                }}
                animate={{
                  x: [0, Math.cos((i * Math.PI * 2) / 8) * 200],
                  y: [0, Math.sin((i * Math.PI * 2) / 8) * 200],
                  opacity: [1, 0],
                  rotate: [0, 360],
                }}
                transition={{ duration: 1, delay: i * 0.05 }}
              >
                {['⭐', '✨', '🌟', '💫', '🔥', '💥', '🎉', '🎊'][i]}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mode toggle pills */}
      <div className="flex gap-2 bg-card p-1.5 rounded-full shadow-sm">
        <button
          onClick={() => setMode('typing')}
          className={`flex items-center gap-1.5 rounded-full px-3 md:px-4 py-2 font-bold transition-all text-sm md:text-base ${
            mode === 'typing'
              ? 'bg-[#7DD3FC] text-slate-800 shadow-md'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Keyboard className="w-4 h-4" />
          {t('typingMode')}
        </button>
        <button
          onClick={() => setMode('choice')}
          className={`flex items-center gap-1.5 rounded-full px-3 md:px-4 py-2 font-bold transition-all text-sm md:text-base ${
            mode === 'choice'
              ? 'bg-[#FF6B9D] text-white shadow-md'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Grid3X3 className="w-4 h-4" />
          {t('choiceMode')}
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-40 gap-4">
          <motion.div
            className="w-14 h-14 border-4 border-pink border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-muted-foreground font-medium">Loading question...</p>
        </div>
      ) : quizData ? (
        <motion.div
          className="w-full max-w-md space-y-4 md:space-y-5"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          {/* Question card */}
          <MagneticDiv magneticStrength={0.1} hoverScale={1.01}>
            <div className="relative bg-card rounded-[1.5rem] md:rounded-[2rem] p-5 md:p-8 shadow-lg text-center overflow-hidden">
              <div className="absolute top-2 left-4 w-6 md:w-8 h-6 md:h-8 bg-amber-200/50 rounded-full" />
              <div className="absolute bottom-4 right-6 w-4 md:w-6 h-4 md:h-6 bg-pink/30 rounded-lg rotate-12" />
              <div className="absolute top-1/2 right-2 w-3 md:w-4 h-3 md:h-4 bg-sky/30 rounded-full" />

              <motion.p
                className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-foreground mb-2 md:mb-3 relative z-10"
                key={quizData.question.id}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                {quizData.question.korean}
              </motion.p>

              <button
                onClick={() => speakWord(quizData.question.korean)}
                className="mb-2 md:mb-3 inline-flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-[#7DD3FC]/30 hover:bg-[#7DD3FC]/50 rounded-full transition-colors"
              >
                <Volume2 className="w-4 md:w-5 h-4 md:h-5 text-sky-600" />
                <span className="text-xs md:text-sm font-bold text-slate-700">Listen</span>
              </button>

              <div className="inline-flex items-center gap-2 px-2 md:px-3 py-1 bg-lavender/30 rounded-full">
                <span className="text-muted-foreground text-xs md:text-sm font-medium">{t('translation')}?</span>
              </div>
            </div>
          </MagneticDiv>

          {/* Answer section */}
          {mode === 'typing' ? (
            <div className="space-y-3 md:space-y-4">
              <Input
                type="text"
                placeholder={t('typeAnswer')}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={showResult}
                className="h-14 md:h-16 text-lg md:text-xl text-center rounded-2xl bg-card font-bold shadow-sm text-foreground"
                autoComplete="off"
              />

              <AnimatePresence>
                {showResult && (
                  <motion.div
                    className={`text-center p-4 md:p-5 rounded-2xl ${isCorrect ? 'bg-emerald-100' : 'bg-red-100'}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                  >
                    <p className="font-extrabold text-lg md:text-xl flex items-center justify-center gap-2">
                      {isCorrect ? (
                        <>
                          <Star className="w-5 md:w-6 h-5 md:h-6 text-amber-500 fill-amber-400" />
                          <span className="text-emerald-700">{t('correct')}</span>
                          <Star className="w-5 md:w-6 h-5 md:h-6 text-amber-500 fill-amber-400" />
                        </>
                      ) : (
                        <span className="text-red-700">{t('incorrect')}</span>
                      )}
                    </p>
                    {!isCorrect && (
                      <p className="text-sm md:text-base mt-2 text-slate-600">
                        {t('translation')}: <span className="font-bold text-slate-800">{quizData.question.english}</span>
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <MagneticButton
                onClick={showResult ? handleNext : handleSubmit}
                disabled={!answer.trim() && !showResult}
                className={`w-full h-14 md:h-16 text-lg md:text-xl font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-colors ${
                  !answer.trim() && !showResult
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#FF6B9D] text-white'
                }`}
                magneticStrength={0.2}
              >
                {showResult ? (
                  <>
                    <RefreshCw className="w-4 md:w-5 h-4 md:h-5" />
                    {t('next')}
                  </>
                ) : (
                  t('submit')
                )}
              </MagneticButton>
            </div>
          ) : (
            <div className="space-y-3 md:space-y-4">
              <div className="grid grid-cols-2 gap-2 md:gap-3">
                {quizData.options.map((option, index) => {
                  const colors = optionColors[index]
                  let buttonClass = `h-20 md:h-24 text-sm md:text-lg font-bold rounded-2xl transition-all shadow-md flex flex-col items-center justify-center gap-1 ${colors.bg} ${colors.text} `

                  if (showResult) {
                    if (index === quizData.correctIndex) {
                      buttonClass = 'h-20 md:h-24 text-sm md:text-lg font-bold rounded-2xl shadow-md flex flex-col items-center justify-center gap-1 bg-emerald-400 text-white ring-4 ring-emerald-300'
                    } else if (index === selectedOption && !isCorrect) {
                      buttonClass = 'h-20 md:h-24 text-sm md:text-lg font-bold rounded-2xl shadow-md flex flex-col items-center justify-center gap-1 bg-red-400 text-white'
                    } else {
                      buttonClass = 'h-20 md:h-24 text-sm md:text-lg font-bold rounded-2xl shadow-md flex flex-col items-center justify-center gap-1 bg-gray-200 text-gray-400'
                    }
                  } else if (selectedOption === index) {
                    buttonClass += ' ring-4 ring-slate-400 scale-105'
                  }

                  return (
                    <MagneticButton
                      key={index}
                      onClick={() => {
                        setSelectedOption(index)
                        handleSubmit(index)
                      }}
                      className={buttonClass}
                      disabled={showResult}
                      magneticStrength={0.25}
                      hoverScale={showResult ? 1 : 1.05}
                    >
                      <span className={`text-base md:text-xl ${selectedOption === index && !showResult ? 'underline' : ''}`}>
                        {option}
                      </span>
                    </MagneticButton>
                  )
                })}
              </div>

              <AnimatePresence>
                {showResult && (
                  <motion.div
                    className={`text-center p-4 md:p-5 rounded-2xl ${isCorrect ? 'bg-emerald-100' : 'bg-red-100'}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                  >
                    <p className="font-extrabold text-lg md:text-xl flex items-center justify-center gap-2">
                      {isCorrect ? (
                        <>
                          <Star className="w-5 md:w-6 h-5 md:h-6 text-amber-500 fill-amber-400" />
                          <span className="text-emerald-700">{t('correct')}</span>
                          <Star className="w-5 md:w-6 h-5 md:h-6 text-amber-500 fill-amber-400" />
                        </>
                      ) : (
                        <span className="text-red-700">{t('incorrect')}</span>
                      )}
                    </p>
                    {!isCorrect && (
                      <p className="text-sm md:text-base mt-2 text-slate-600">
                        The answer was: <span className="font-bold text-slate-800">{quizData.question.english}</span>
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="text-center text-muted-foreground py-12">
          <div className="w-20 h-20 mx-auto mb-4 bg-amber-100 rounded-full flex items-center justify-center">
            <span className="text-4xl">📝</span>
          </div>
          <p className="font-medium">{t('noWords')}</p>
        </div>
      )}
    </div>
  )
}

export default function QuizPage() {
  return (
    <ClientLayout>
      <QuizContent />
    </ClientLayout>
  )
}
