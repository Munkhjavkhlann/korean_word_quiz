import { NextResponse } from 'next/server'
import { getAllWords, addWord, wordExists } from '@/lib/db'

export async function GET() {
  try {
    const words = await getAllWords()
    return NextResponse.json(words)
  } catch (error) {
    console.error('Error fetching words:', error)
    return NextResponse.json({ error: 'Failed to fetch words' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { korean, english } = await request.json()

    if (!korean || !english) {
      return NextResponse.json({ error: 'Korean and English words are required' }, { status: 400 })
    }

    const trimmedKorean = korean.trim()
    const trimmedEnglish = english.trim().toLowerCase()

    // Check for duplicate word
    const exists = await wordExists(trimmedKorean, trimmedEnglish)
    if (exists) {
      return NextResponse.json({
        error: 'This word already exists!',
        errorType: 'duplicate'
      }, { status: 409 })
    }

    const word = await addWord(trimmedKorean, trimmedEnglish)
    return NextResponse.json(word)
  } catch (error) {
    console.error('Error adding word:', error)
    return NextResponse.json({ error: 'Failed to add word' }, { status: 500 })
  }
}
