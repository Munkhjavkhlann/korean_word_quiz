import { NextResponse } from 'next/server'
import { deleteWord } from '@/lib/db'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await deleteWord(parseInt(id))
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting word:', error)
    return NextResponse.json({ error: 'Failed to delete word' }, { status: 500 })
  }
}
