import { NextResponse } from 'next/server'
import { getLeaderboard, addLeaderboardEntry } from '@/lib/db'

export async function GET() {
  try {
    const entries = await getLeaderboard(50)
    return NextResponse.json(entries)
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { name, streak } = await request.json()

    if (!name || typeof streak !== 'number') {
      return NextResponse.json({ error: 'Name and streak are required' }, { status: 400 })
    }

    if (streak < 5) {
      return NextResponse.json({ error: 'Streak must be at least 5' }, { status: 400 })
    }

    const trimmedName = name.trim().slice(0, 50) // Limit name length

    const entry = await addLeaderboardEntry(trimmedName, streak)
    return NextResponse.json(entry)
  } catch (error) {
    console.error('Error adding leaderboard entry:', error)
    return NextResponse.json({ error: 'Failed to add entry' }, { status: 500 })
  }
}
