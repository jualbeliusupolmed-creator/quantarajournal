import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const submission = await prisma.submission.findUnique({
      where: { id: parseInt(id) },
      include: {
        reports: { orderBy: { createdAt: 'desc' } },
        messages: { orderBy: { createdAt: 'asc' } },
        assets: { orderBy: { createdAt: 'desc' } },
        invoices: { orderBy: { createdAt: 'desc' } },
      },
    })
    if (!submission) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const { password: _pw, signatureData: _sig, ...safe } = submission
    return NextResponse.json({ submission: safe })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
