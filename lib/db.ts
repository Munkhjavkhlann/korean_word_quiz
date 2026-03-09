import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL!)

export interface KoreanWord {
  id: number
  korean: string
  english: string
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
