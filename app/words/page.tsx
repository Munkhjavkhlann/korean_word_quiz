'use client'

import { useState, useEffect } from 'react'
import { ClientLayout } from '@/components/client-layout'
import { useLanguage } from '@/lib/language-context'
import { Button } from '@/components/ui/button'
import { Trash2, Volume2, Search, Star, Sparkles } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { MagneticDiv } from '@/components/magnetic-button'
import { motion, AnimatePresence } from 'framer-motion'
import type { KoreanWord } from '@/lib/db'

const cardColors = [
  { bg: 'bg-[#FFE4EC]', accent: 'bg-[#FF6B9D]', accentText: 'text-white' },
  { bg: 'bg-[#E0F4FC]', accent: 'bg-[#7DD3FC]', accentText: 'text-slate-800' },
  { bg: 'bg-[#D1FAE5]', accent: 'bg-[#6EE7B7]', accentText: 'text-slate-800' },
  { bg: 'bg-[#FEF3C7]', accent: 'bg-[#FBBF24]', accentText: 'text-slate-800' },
  { bg: 'bg-[#EDE9FE]', accent: 'bg-[#C4B5FD]', accentText: 'text-slate-800' },
]

function WordsContent() {
  const { t } = useLanguage()
  const [words, setWords] = useState<KoreanWord[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    fetchWords()
  }, [])

  const fetchWords = async () => {
    try {
      const res = await fetch('/api/words')
      const data = await res.json()
      if (Array.isArray(data)) {
        setWords(data)
      }
    } catch (error) {
      console.error('Error fetching words:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/words/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setWords(words.filter(w => w.id !== id))
      }
    } catch (error) {
      console.error('Error deleting word:', error)
    } finally {
      setDeletingId(null)
    }
  }

  const speakWord = (korean: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(korean)
      utterance.lang = 'ko-KR'
      utterance.rate = 0.8
      speechSynthesis.speak(utterance)
    }
  }

  const filteredWords = words.filter(word =>
    word.korean.includes(searchTerm) ||
    word.english.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!mounted) {
    return null
  }

  return (
    <div className="space-y-6 pb-4">
      {/* Header with cute decoration */}
      <motion.div 
        className="text-center space-y-3"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="inline-flex items-center justify-center gap-2">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
          </motion.div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-foreground">{t('wordList')}</h1>
          <motion.div
            animate={{ rotate: [0, -15, 15, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.2 }}
          >
            <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
          </motion.div>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 rounded-full">
          <Sparkles className="w-4 h-4 text-purple-500" />
          <p className="text-sm font-bold text-slate-700">
            {t('totalWords')}: {words.length}
          </p>
        </div>
      </motion.div>

      {/* Search with fun styling */}
      <motion.div 
        className="relative"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pink" />
        <Input
          type="text"
          placeholder={`${t('korean')} / ${t('english')}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-12 h-14 rounded-2xl bg-card text-lg font-medium shadow-sm focus:ring-2 focus:ring-pink/50 text-foreground placeholder:text-muted-foreground"
        />
      </motion.div>

      {/* Word list with colorful cards */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-40 gap-4">
          <motion.div 
            className="w-12 h-12 border-4 border-pink border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-muted-foreground font-medium">Loading words...</p>
        </div>
      ) : filteredWords.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-amber-100 rounded-full flex items-center justify-center">
            <span className="text-5xl">📚</span>
          </div>
          <p className="text-muted-foreground font-medium text-lg">{t('noWords')}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {filteredWords.map((word, index) => {
              const colorSet = cardColors[index % cardColors.length]
              return (
                <motion.div
                  key={word.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <MagneticDiv
                    magneticStrength={0.15}
                    hoverScale={1.02}
                    className="cursor-default"
                  >
                    <div className={`${colorSet.bg} rounded-3xl p-5 shadow-sm`}>
                      <div className="flex items-center gap-4">
                        {/* Color accent circle with number */}
                        <div className={`${colorSet.accent} ${colorSet.accentText} w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-md shrink-0`}>
                          {index + 1}
                        </div>
                        
                        {/* Word content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-2xl md:text-3xl font-extrabold text-slate-800 truncate">
                              {word.korean}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => speakWord(word.korean)}
                              className="shrink-0 w-10 h-10 p-0 rounded-full hover:bg-white/50 text-sky-600"
                            >
                              <Volume2 className="w-5 h-5" />
                            </Button>
                          </div>
                          {/* Translation always visible */}
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Translation:</span>
                            <p className="text-lg font-bold text-slate-700">
                              {word.english}
                            </p>
                          </div>
                        </div>
                        
                        {/* Delete button */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(word.id)}
                          disabled={deletingId === word.id}
                          className="shrink-0 w-10 h-10 p-0 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50"
                        >
                          {deletingId === word.id ? (
                            <motion.div 
                              className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </MagneticDiv>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}
      
      {/* Decorative bottom shapes */}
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

export default function WordsPage() {
  return (
    <ClientLayout>
      <WordsContent />
    </ClientLayout>
  )
}
