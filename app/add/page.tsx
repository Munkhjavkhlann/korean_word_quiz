'use client'

import { useState } from 'react'
import { ClientLayout } from '@/components/client-layout'
import { useLanguage } from '@/lib/language-context'
import { Input } from '@/components/ui/input'
import { PlusCircle, Check, Sparkles, Star, Heart } from 'lucide-react'
import { Confetti } from '@/components/confetti'
import { MagneticButton, MagneticDiv } from '@/components/magnetic-button'
import { motion, AnimatePresence } from 'framer-motion'

const recentColors = [
  { bg: 'bg-[#FFE4EC]', text: 'text-slate-800' },
  { bg: 'bg-[#E0F4FC]', text: 'text-slate-800' },
  { bg: 'bg-[#D1FAE5]', text: 'text-slate-800' },
  { bg: 'bg-[#FEF3C7]', text: 'text-slate-800' },
  { bg: 'bg-[#EDE9FE]', text: 'text-slate-800' },
]

function AddWordContent() {
  const { t } = useLanguage()
  const [korean, setKorean] = useState('')
  const [english, setEnglish] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [recentWords, setRecentWords] = useState<{ korean: string; english: string }[]>([])
  const [error, setError] = useState<string | null>(null)
  const [shake, setShake] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!korean.trim() || !english.trim()) return

    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/words', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ korean: korean.trim(), english: english.trim() }),
      })

      const data = await res.json()

      if (res.ok) {
        setRecentWords(prev => [{ korean: korean.trim(), english: english.trim() }, ...prev.slice(0, 4)])
        setKorean('')
        setEnglish('')
        setSuccess(true)
        setShowConfetti(true)
        setTimeout(() => {
          setSuccess(false)
          setShowConfetti(false)
        }, 2000)
      } else if (res.status === 409 && data.errorType === 'duplicate') {
        setError('This word already exists! Try a different one.')
        setShake(true)
        setTimeout(() => setShake(false), 600)
      } else {
        setError(data.error || 'Failed to add word')
        setShake(true)
        setTimeout(() => setShake(false), 600)
      }
    } catch (error) {
      console.error('Error adding word:', error)
      setError('Something went wrong. Try again!')
      setShake(true)
      setTimeout(() => setShake(false), 600)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="space-y-8 pb-4">
      <Confetti show={showConfetti} />
      
      {/* Header with cute icon */}
      <motion.div 
        className="text-center space-y-3"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="relative w-20 h-20 mx-auto">
          <motion.div 
            className="w-20 h-20 bg-[#6EE7B7] rounded-[1.5rem] flex items-center justify-center shadow-lg"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <PlusCircle className="w-10 h-10 text-white" />
          </motion.div>
          {/* Floating decorations */}
          <motion.div
            className="absolute -top-2 -right-2"
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
          </motion.div>
          <motion.div
            className="absolute -bottom-1 -left-2"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <Heart className="w-4 h-4 text-pink fill-pink" />
          </motion.div>
        </div>
        <h1 className="text-2xl md:text-4xl font-extrabold text-foreground">{t('addNewWord')}</h1>
        <p className="text-muted-foreground text-lg">
          {t('welcomeMessage')}
        </p>
      </motion.div>

      {/* Form with fun styling */}
      <motion.form 
        onSubmit={handleSubmit} 
        className="space-y-5"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-500 uppercase tracking-wide">
            <span className="w-6 h-6 bg-pink/30 rounded-lg flex items-center justify-center text-pink text-xs font-extrabold">KO</span>
            {t('koreanWord')}
          </label>
          <Input
            type="text"
            placeholder={t('enterKorean')}
            value={korean}
            onChange={(e) => setKorean(e.target.value)}
            className="h-16 text-2xl text-center rounded-2xl bg-card font-bold shadow-sm focus:ring-2 focus:ring-pink/50 text-foreground placeholder:text-muted-foreground"
            autoComplete="off"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-500 uppercase tracking-wide">
            <span className="w-6 h-6 bg-sky/30 rounded-lg flex items-center justify-center text-sky-600 text-xs font-extrabold">EN</span>
            {t('englishTranslation')}
          </label>
          <Input
            type="text"
            placeholder={t('enterEnglish')}
            value={english}
            onChange={(e) => setEnglish(e.target.value)}
            className="h-14 text-xl text-center rounded-2xl bg-card font-medium shadow-sm focus:ring-2 focus:ring-sky/50 text-foreground placeholder:text-muted-foreground"
            autoComplete="off"
          />
        </div>

        <MagneticButton
          onClick={() => {}}
          disabled={!korean.trim() || !english.trim() || loading}
          className={`w-full h-16 text-xl font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 ${
            !korean.trim() || !english.trim() || loading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : success
                ? 'bg-[#6EE7B7] text-white'
                : 'bg-[#FF6B9D] text-white'
          } ${shake ? 'animate-shake' : ''}`}
          magneticStrength={0.2}
        >
          {loading ? (
            <motion.div 
              className="w-7 h-7 border-4 border-current border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          ) : success ? (
            <>
              <Check className="w-6 h-6" />
              {t('wordAdded')}
            </>
          ) : (
            <>
              <Sparkles className="w-6 h-6" />
              {t('add')}
            </>
          )}
        </MagneticButton>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              className="bg-red-100 border-2 border-red-300 rounded-2xl p-4 text-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <p className="text-red-700 font-bold flex items-center justify-center gap-2">
                <span className="text-xl">⚠️</span>
                {error}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.form>

      {/* Recently added with colorful cards */}
      <AnimatePresence>
        {recentWords.length > 0 && (
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide">
                Recently Added
              </h2>
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            </div>
            <div className="space-y-3">
              {recentWords.map((word, index) => (
                <motion.div
                  key={`${word.korean}-${index}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <MagneticDiv
                    magneticStrength={0.15}
                    hoverScale={1.02}
                    className="cursor-default"
                  >
                    <div className={`${recentColors[index % recentColors.length].bg} rounded-2xl p-4 flex items-center justify-between shadow-sm`}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white/70 rounded-xl flex items-center justify-center font-bold text-slate-700">
                          {index + 1}
                        </div>
                        <span className="font-extrabold text-xl text-slate-800">{word.korean}</span>
                      </div>
                      <span className="font-medium text-slate-600">{word.english}</span>
                    </div>
                  </MagneticDiv>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Decorative bottom shapes */}
      <motion.div 
        className="flex justify-center items-center gap-3 pt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <motion.div 
          className="w-4 h-4 rounded-full bg-pink"
          animate={{ y: [-3, 3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse' }}
        />
        <motion.div 
          className="w-3 h-3 rounded-lg bg-sky rotate-45"
          animate={{ y: [3, -3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', delay: 0.2 }}
        />
        <motion.div 
          className="w-5 h-5 rounded-full bg-mint"
          animate={{ y: [-3, 3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', delay: 0.4 }}
        />
        <motion.div 
          className="w-3 h-3 rounded-lg bg-sunny rotate-45"
          animate={{ y: [3, -3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', delay: 0.6 }}
        />
        <motion.div 
          className="w-4 h-4 rounded-full bg-lavender"
          animate={{ y: [-3, 3] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', delay: 0.8 }}
        />
      </motion.div>
    </div>
  )
}

export default function AddWordPage() {
  return (
    <ClientLayout>
      <AddWordContent />
    </ClientLayout>
  )
}
