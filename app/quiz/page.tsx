'use client'

import { useState, useEffect, useCallback } from 'react'
import { ClientLayout } from '@/components/client-layout'
import { useLanguage } from '@/lib/language-context'
import { Input } from '@/components/ui/input'
import { PhysicsConfetti } from '@/components/physics-confetti'
import { SuccessMessage } from '@/components/success-message'
import { MagneticButton, MagneticDiv } from '@/components/magnetic-button'
import { motion, AnimatePresence } from 'framer-motion'
import { Keyboard, Grid3X3, RefreshCw, Trophy, Star, Zap, Heart, Volume2 } from 'lucide-react'
import type { KoreanWord } from '@/lib/db'

type QuizMode = 'select' | 'typing' | 'choice'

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
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [shake, setShake] = useState(false)
  const [streak, setStreak] = useState(0)

  const fetchQuiz = useCallback(async () => {
    setLoading(true)
    setShowResult(false)
    setAnswer('')
    setSelectedOption(null)
    setShowConfetti(false)
    setShowSuccess(false)
    
    try {
      const res = await fetch('/api/quiz')
      const data = await res.json()
      if (data.question) {
        setQuizData(data)
      }
    } catch (error) {
      console.error('Error fetching quiz:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (mode !== 'select') {
      fetchQuiz()
    }
  }, [mode, fetchQuiz])

  const speakWord = (korean: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(korean)
      utterance.lang = 'ko-KR'
      utterance.rate = 0.8
      speechSynthesis.speak(utterance)
    }
  }

  const handleSubmit = () => {
    if (!quizData) return
    
    let correct = false
    
    if (mode === 'typing') {
      correct = answer.trim().toLowerCase() === quizData.question.english.toLowerCase()
    } else if (mode === 'choice' && selectedOption !== null) {
      correct = selectedOption === quizData.correctIndex
    }
    
    setIsCorrect(correct)
    setShowResult(true)
    setTotalQuestions(prev => prev + 1)
    
    if (correct) {
      setScore(prev => prev + 1)
      setStreak(prev => prev + 1)
      setShowConfetti(true)
      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
      }, 1500)
    } else {
      setStreak(0)
      setShake(true)
      setTimeout(() => setShake(false), 600)
    }
  }

  const handleOptionClick = (index: number) => {
    if (showResult) return
    setSelectedOption(index)
  }

  const handleNext = () => {
    // Drop the floor - shapes will fall out of view
    setShowConfetti(false)
    // Wait for shapes to fall out before fetching next question
    setTimeout(() => {
      fetchQuiz()
    }, 800)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !showResult && answer.trim()) {
      handleSubmit()
    }
  }

  if (mode === 'select') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-8">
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
              onClick={() => setMode('typing')}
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
              {/* Decorative circles */}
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
              onClick={() => setMode('choice')}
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
              {/* Decorative circles */}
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

  return (
    <div className="flex flex-col items-center min-h-[70vh] gap-5 pt-2">
      <PhysicsConfetti show={showConfetti} />
      <SuccessMessage show={showSuccess} />
      
      {/* Score and streak */}
      <motion.div 
        className="flex items-center gap-3"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2 px-4 py-2 bg-amber-100 rounded-full">
          <Trophy className="w-5 h-5 text-amber-600" />
          <span className="font-bold text-slate-700">{t('score')}: {score}/{totalQuestions}</span>
        </div>
        <AnimatePresence>
          {streak > 1 && (
            <motion.div 
              className="flex items-center gap-1 px-3 py-2 bg-pink/30 rounded-full"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              <Zap className="w-4 h-4 text-pink fill-pink" />
              <span className="font-bold text-pink">{streak} streak!</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      
      {/* Mode toggle pills */}
      <div className="flex gap-2 bg-card p-1.5 rounded-full shadow-sm">
        <button
          onClick={() => setMode('typing')}
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 font-bold transition-all ${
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
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 font-bold transition-all ${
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
          className={`w-full max-w-md space-y-5 ${shake ? 'animate-shake' : ''}`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          {/* Question card */}
          <MagneticDiv magneticStrength={0.1} hoverScale={1.01}>
            <div className="relative bg-card rounded-[2rem] p-8 shadow-lg text-center overflow-hidden">
              {/* Decorative shapes in card */}
              <div className="absolute top-2 left-4 w-8 h-8 bg-amber-200/50 rounded-full" />
              <div className="absolute bottom-4 right-6 w-6 h-6 bg-pink/30 rounded-lg rotate-12" />
              <div className="absolute top-1/2 right-2 w-4 h-4 bg-sky/30 rounded-full" />
              
              <motion.p 
                className="text-5xl md:text-7xl font-extrabold text-foreground mb-3 relative z-10"
                key={quizData.question.id}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                {quizData.question.korean}
              </motion.p>
              
              {/* Listen button */}
              <button
                onClick={() => speakWord(quizData.question.korean)}
                className="mb-3 inline-flex items-center gap-2 px-4 py-2 bg-[#7DD3FC]/30 hover:bg-[#7DD3FC]/50 rounded-full transition-colors"
              >
                <Volume2 className="w-5 h-5 text-sky-600" />
                <span className="text-sm font-bold text-slate-700">Listen</span>
              </button>
              
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-lavender/30 rounded-full">
                <span className="text-muted-foreground text-sm font-medium">{t('translation')}?</span>
              </div>
            </div>
          </MagneticDiv>
          
          {/* Answer section */}
          {mode === 'typing' ? (
            <div className="space-y-4">
              <Input
                type="text"
                placeholder={t('typeAnswer')}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={showResult}
                className="h-16 text-xl text-center rounded-2xl bg-card font-bold shadow-sm text-foreground"
                autoComplete="off"
              />
              
              <AnimatePresence>
                {showResult && (
                  <motion.div 
                    className={`text-center p-5 rounded-2xl ${isCorrect ? 'bg-emerald-100' : 'bg-red-100'}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                  >
                    <p className="font-extrabold text-xl flex items-center justify-center gap-2">
                      {isCorrect ? (
                        <>
                          <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
                          <span className="text-emerald-700">{t('correct')}</span>
                          <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
                        </>
                      ) : (
                        <span className="text-red-700">{t('incorrect')}</span>
                      )}
                    </p>
                    {!isCorrect && (
                      <p className="text-sm mt-2 text-slate-600">
                        {t('translation')}: <span className="font-bold text-slate-800">{quizData.question.english}</span>
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              
              <MagneticButton
                onClick={showResult ? handleNext : handleSubmit}
                disabled={!answer.trim() && !showResult}
                className={`w-full h-16 text-xl font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-colors ${
                  !answer.trim() && !showResult 
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                    : 'bg-[#FF6B9D] text-white'
                }`}
                magneticStrength={0.2}
              >
                {showResult ? (
                  <>
                    <RefreshCw className="w-5 h-5" />
                    {t('next')}
                  </>
                ) : (
                  t('submit')
                )}
              </MagneticButton>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {quizData.options.map((option, index) => {
                  const colors = optionColors[index]
                  let buttonClass = `h-24 text-lg font-bold rounded-2xl transition-all shadow-md flex flex-col items-center justify-center gap-1 ${colors.bg} ${colors.text} `
                  
                  if (showResult) {
                    if (index === quizData.correctIndex) {
                      buttonClass = 'h-24 text-lg font-bold rounded-2xl shadow-md flex flex-col items-center justify-center gap-1 bg-emerald-400 text-white ring-4 ring-emerald-300'
                    } else if (index === selectedOption && !isCorrect) {
                      buttonClass = 'h-24 text-lg font-bold rounded-2xl shadow-md flex flex-col items-center justify-center gap-1 bg-red-400 text-white'
                    } else {
                      buttonClass = 'h-24 text-lg font-bold rounded-2xl shadow-md flex flex-col items-center justify-center gap-1 bg-gray-200 text-gray-400'
                    }
                  } else if (selectedOption === index) {
                    buttonClass += ' ring-4 ring-slate-400 scale-105'
                  }
                  
                  return (
                    <MagneticButton
                      key={index}
                      onClick={() => handleOptionClick(index)}
                      className={buttonClass}
                      disabled={showResult}
                      magneticStrength={0.25}
                      hoverScale={showResult ? 1 : 1.05}
                    >
                      <span className="text-xl">{option}</span>
                    </MagneticButton>
                  )
                })}
              </div>
              
              <AnimatePresence>
                {showResult && (
                  <motion.div 
                    className={`text-center p-5 rounded-2xl ${isCorrect ? 'bg-emerald-100' : 'bg-red-100'}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                  >
                    <p className="font-extrabold text-xl flex items-center justify-center gap-2">
                      {isCorrect ? (
                        <>
                          <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
                          <span className="text-emerald-700">{t('correct')}</span>
                          <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
                        </>
                      ) : (
                        <span className="text-red-700">{t('incorrect')}</span>
                      )}
                    </p>
                    {!isCorrect && (
                      <p className="text-sm mt-2 text-slate-600">
                        The answer was: <span className="font-bold text-slate-800">{quizData.question.english}</span>
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              
              <MagneticButton
                onClick={showResult ? handleNext : handleSubmit}
                disabled={selectedOption === null && !showResult}
                className={`w-full h-16 text-xl font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-colors ${
                  selectedOption === null && !showResult 
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                    : 'bg-[#C4B5FD] text-slate-800'
                }`}
                magneticStrength={0.2}
              >
                {showResult ? (
                  <>
                    <RefreshCw className="w-5 h-5" />
                    {t('next')}
                  </>
                ) : (
                  t('submit')
                )}
              </MagneticButton>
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
