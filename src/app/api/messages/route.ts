import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const submissionId = parseInt(searchParams.get('submissionId') || '0')
  if (!submissionId) return NextResponse.json({ error: 'Invalid' }, { status: 400 })

  const messages = await prisma.submissionMessage.findMany({
    where: { submissionId },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json({ messages })
}

export async function POST(req: NextRequest) {
  try {
    const { submissionId, message } = await req.json()
    if (!submissionId || !message?.trim()) {
      return NextResponse.json({ error: 'Invalid' }, { status: 400 })
    }

    const msg = await prisma.submissionMessage.create({
      data: { submissionId: parseInt(submissionId), sender: 'author', message: message.trim() },
    })
    return NextResponse.json({ message: msg }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
