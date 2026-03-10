'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BookOpen, PlusCircle, Sparkles, Globe, Trophy } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { motion } from 'framer-motion'

const navItems = [
  { href: '/', icon: Home, labelKey: 'home' },
  { href: '/quiz', icon: Sparkles, labelKey: 'quiz' },
  { href: '/leaderboard', icon: Trophy, labelKey: 'leaderboard' },
  { href: '/words', icon: BookOpen, labelKey: 'words' },
  { href: '/add', icon: PlusCircle, labelKey: 'add' },
]

const navColors = [
  { active: 'bg-[#FF6B9D] text-white', hover: 'hover:bg-pink/20' },
  { active: 'bg-[#FBBF24] text-slate-800', hover: 'hover:bg-amber-100' },
  { active: 'bg-orange-400 text-white', hover: 'hover:bg-orange-100' },
  { active: 'bg-[#7DD3FC] text-slate-800', hover: 'hover:bg-sky-100' },
  { active: 'bg-[#6EE7B7] text-slate-800', hover: 'hover:bg-emerald-100' },
]

export function Navigation() {
  const pathname = usePathname()
  const { language, setLanguage, t } = useLanguage()

  return (
    <>
      {/* Mobile bottom navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-2 pb-[env(safe-area-inset-bottom)] z-50 shadow-lg">
        <div className="flex items-center justify-around max-w-md mx-auto py-2">
          {navItems.map((item, index) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            const colors = navColors[index]
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all ${
                  isActive 
                    ? `${colors.active} scale-105 shadow-md` 
                    : `text-slate-500 ${colors.hover}`
                }`}
              >
                <Icon className={`w-6 h-6 ${isActive ? '' : ''}`} />
                <span className="text-[10px] font-bold">{t(item.labelKey)}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Desktop top navigation */}
      <nav className="hidden md:flex fixed top-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-b border-slate-200 px-6 py-3 z-50 shadow-sm">
        <div className="flex items-center justify-between max-w-4xl mx-auto w-full">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div 
              className="w-11 h-11 bg-[#FF6B9D] rounded-2xl flex items-center justify-center shadow-md"
              whileHover={{ scale: 1.1, rotate: 3 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-xl font-extrabold text-white">한</span>
            </motion.div>
            <span className="text-xl font-extrabold text-slate-800">Korean Quiz</span>
          </Link>

          {/* Nav items */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-full p-1.5">
            {navItems.map((item, index) => {
              const isActive = pathname === item.href
              const Icon = item.icon
              const colors = navColors[index]
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold transition-all ${
                    isActive 
                      ? `${colors.active} shadow-md` 
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t(item.labelKey)}</span>
                </Link>
              )
            })}
          </div>

          {/* Language toggle */}
          <motion.button
            onClick={() => setLanguage(language === 'en' ? 'ko' : 'en')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full font-bold bg-purple-100 hover:bg-purple-200 text-slate-700 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Globe className="w-4 h-4 text-purple-500" />
            {language === 'en' ? '한국어' : 'English'}
          </motion.button>
        </div>
      </nav>

      {/* Mobile language toggle (floating button) */}
      <motion.button
        onClick={() => setLanguage(language === 'en' ? 'ko' : 'en')}
        className="md:hidden fixed top-4 right-4 z-50 flex items-center gap-1.5 px-3 py-2 rounded-full shadow-lg font-bold bg-white hover:bg-slate-50 transition-colors border border-slate-200 text-slate-700"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Globe className="w-4 h-4 text-purple-500" />
        <span className="text-sm">{language === 'en' ? '한' : 'EN'}</span>
      </motion.button>
    </>
  )
}
