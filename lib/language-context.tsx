'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

type Language = 'en' | 'ko'

interface Translations {
  [key: string]: {
    en: string
    ko: string
  }
}

const translations: Translations = {
  appTitle: { en: 'Korean Word Quiz', ko: '한국어 단어 퀴즈' },
  startQuiz: { en: 'Start Quiz', ko: '퀴즈 시작' },
  viewWords: { en: 'View All Words', ko: '모든 단어 보기' },
  addWord: { en: 'Add New Word', ko: '새 단어 추가' },
  typingMode: { en: 'Typing Mode', ko: '타이핑 모드' },
  choiceMode: { en: 'Multiple Choice', ko: '객관식 모드' },
  typeAnswer: { en: 'Type your answer...', ko: '답을 입력하세요...' },
  submit: { en: 'Submit', ko: '제출' },
  next: { en: 'Next', ko: '다음' },
  correct: { en: 'Correct!', ko: '정답!' },
  incorrect: { en: 'Try Again!', ko: '다시 해보세요!' },
  amazing: { en: 'Amazing!', ko: '대단해요!' },
  great: { en: 'Great Job!', ko: '잘했어요!' },
  perfect: { en: 'Perfect!', ko: '완벽해요!' },
  keepGoing: { en: 'Keep Going!', ko: '계속 해봐요!' },
  korean: { en: 'Korean', ko: '한국어' },
  english: { en: 'English', ko: '영어' },
  translation: { en: 'Translation', ko: '번역' },
  wordList: { en: 'Word List', ko: '단어 목록' },
  addNewWord: { en: 'Add New Word', ko: '새 단어 추가' },
  koreanWord: { en: 'Korean Word', ko: '한국어 단어' },
  englishTranslation: { en: 'English Translation', ko: '영어 번역' },
  add: { en: 'Add', ko: '추가' },
  delete: { en: 'Delete', ko: '삭제' },
  home: { en: 'Home', ko: '홈' },
  quiz: { en: 'Quiz', ko: '퀴즈' },
  words: { en: 'Words', ko: '단어' },
  leaderboard: { en: 'Ranks', ko: '순위' },
  score: { en: 'Score', ko: '점수' },
  loading: { en: 'Loading...', ko: '로딩중...' },
  noWords: { en: 'No words yet!', ko: '아직 단어가 없어요!' },
  welcomeMessage: { en: 'Learn Korean words in a fun way!', ko: '재미있게 한국어 단어를 배워보세요!' },
  selectMode: { en: 'Select Quiz Mode', ko: '퀴즈 모드 선택' },
  totalWords: { en: 'Total Words', ko: '총 단어' },
  wordAdded: { en: 'Word added successfully!', ko: '단어가 추가되었습니다!' },
  enterKorean: { en: 'Enter Korean word', ko: '한국어 단어 입력' },
  enterEnglish: { en: 'Enter English translation', ko: '영어 번역 입력' },
}

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en')

  const t = (key: string): string => {
    return translations[key]?.[language] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
