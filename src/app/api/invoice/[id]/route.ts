import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const invoice = await prisma.submissionInvoice.findUnique({
      where: { id: parseInt(id) },
      include: { submission: true },
    })
    if (!invoice) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const settings = await prisma.journalSetting.findFirst()
    return NextResponse.json({ invoice, settings })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
