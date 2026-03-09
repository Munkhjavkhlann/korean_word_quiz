import { NextResponse } from 'next/server'
import { getRandomWords, getAllWords } from '@/lib/db'

export async function GET() {
  try {
    // Get one word for the question
    const questionWords = await getRandomWords(1)
    
    if (questionWords.length === 0) {
      return NextResponse.json({ error: 'No words available' }, { status: 404 })
    }
    
    const question = questionWords[0]
    
    // Get all words for options (we need at least 4)
    const allWords = await getAllWords()
    
    if (allWords.length < 4) {
      // If not enough words, return with just the correct answer
      return NextResponse.json({
        question,
        options: [question.english],
        correctIndex: 0
      })
    }
    
    // Get 3 wrong options (excluding the correct answer)
    const wrongOptions = allWords
      .filter(w => w.id !== question.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(w => w.english)
    
    // Combine and shuffle options
    const options = [question.english, ...wrongOptions]
      .sort(() => Math.random() - 0.5)
    
    const correctIndex = options.indexOf(question.english)
    
    return NextResponse.json({
      question,
      options,
      correctIndex
    })
  } catch (error) {
    console.error('Error getting quiz question:', error)
    return NextResponse.json({ error: 'Failed to get quiz question' }, { status: 500 })
  }
}
