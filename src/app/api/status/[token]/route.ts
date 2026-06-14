import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params
    const submission = await prisma.submission.findUnique({
      where: { trackingToken: token },
    })
    if (!submission) {
      return NextResponse.json({ error: 'Naskah tidak ditemukan.' }, { status: 404 })
    }
    return NextResponse.json({ submission })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
