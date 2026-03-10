import { NextResponse } from 'next/server'
import { getRandomWords, getAllWords } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const excludeIds = searchParams.get('excludeIds')?.split(',').map(Number).filter(id => !isNaN(id)) || []

    // Get all words first
    const allWords = await getAllWords()

    if (allWords.length === 0) {
      return NextResponse.json({ error: 'No words available' }, { status: 404 })
    }

    // Filter out already seen words
    const availableWords = allWords.filter(w => !excludeIds.includes(w.id))

    // If no words available after filtering, reset and allow all words
    const wordsToUse = availableWords.length > 0 ? availableWords : allWords

    // Get random word for the question
    const questionWords = wordsToUse.sort(() => Math.random() - 0.5).slice(0, 1)
    const question = questionWords[0]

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
