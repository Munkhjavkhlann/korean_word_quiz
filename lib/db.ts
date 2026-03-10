import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL!)

export interface KoreanWord {
  id: number
  korean: string
  english: string
  created_at: string
}

export interface LeaderboardEntry {
  id: number
  name: string
  streak: number
  created_at: string
}

export async function getAllWords(): Promise<KoreanWord[]> {
  const words = await sql`SELECT * FROM korean_words ORDER BY created_at DESC`
  return words as KoreanWord[]
}

export async function getRandomWords(count: number): Promise<KoreanWord[]> {
  const words = await sql`SELECT * FROM korean_words ORDER BY RANDOM() LIMIT ${count}`
  return words as KoreanWord[]
}

export async function wordExists(korean: string, english: string): Promise<boolean> {
  const result = await sql`
    SELECT COUNT(*) as count FROM korean_words
    WHERE LOWER(korean) = LOWER(${korean}) OR LOWER(english) = LOWER(${english})
  `
  return parseInt(result[0].count as string) > 0
}

export async function addWord(korean: string, english: string): Promise<KoreanWord> {
  const result = await sql`
    INSERT INTO korean_words (korean, english)
    VALUES (${korean}, ${english})
    RETURNING *
  `
  return result[0] as KoreanWord
}

export async function deleteWord(id: number): Promise<void> {
  await sql`DELETE FROM korean_words WHERE id = ${id}`
}

export async function getWordCount(): Promise<number> {
  const result = await sql`SELECT COUNT(*) as count FROM korean_words`
  return parseInt(result[0].count as string)
}

// Leaderboard functions
export async function getLeaderboard(limit: number = 100): Promise<LeaderboardEntry[]> {
  const entries = await sql`
    SELECT * FROM leaderboard
    ORDER BY streak DESC, created_at ASC
    LIMIT ${limit}
  `
  return entries as LeaderboardEntry[]
}

export async function addLeaderboardEntry(name: string, streak: number): Promise<LeaderboardEntry> {
  const result = await sql`
    INSERT INTO leaderboard (name, streak)
    VALUES (${name}, ${streak})
    RETURNING *
  `
  return result[0] as LeaderboardEntry
}

export async function getHighStreaks(minStreak: number = 5): Promise<LeaderboardEntry[]> {
  const entries = await sql`
    SELECT * FROM leaderboard
    WHERE streak >= ${minStreak}
    ORDER BY streak DESC, created_at ASC
  `
  return entries as LeaderboardEntry[]
}
