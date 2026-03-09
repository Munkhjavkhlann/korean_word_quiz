import { NextResponse } from 'next/server'
import { getAllWords, addWord } from '@/lib/db'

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
    
    const word = await addWord(korean.trim(), english.trim().toLowerCase())
    return NextResponse.json(word)
  } catch (error) {
    console.error('Error adding word:', error)
    return NextResponse.json({ error: 'Failed to add word' }, { status: 500 })
  }
}
