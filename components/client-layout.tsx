'use client'

import { ReactNode } from 'react'
import { LanguageProvider } from '@/lib/language-context'
import { Navigation } from '@/components/navigation'

export function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <div className="min-h-screen pb-20 md:pt-16 md:pb-8">
        <Navigation />
        <main className="max-w-2xl mx-auto px-4 py-6">
          {children}
        </main>
      </div>
    </LanguageProvider>
  )
}
