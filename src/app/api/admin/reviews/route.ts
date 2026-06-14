import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'

export async function GET() {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      submission: { select: { id: true, articleTitle: true } },
      reviewer: { select: { id: true, name: true, email: true } },
    },
  })
  return NextResponse.json({ reviews })
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { submissionId, reviewerId, dueDate } = await req.json()
  const review = await prisma.review.create({
    data: {
      submissionId: parseInt(submissionId),
      reviewerId: parseInt(reviewerId),
      assignedById: session.id,
      dueDate: dueDate ? new Date(dueDate) : null,
      status: 'pending',
    },
    include: {
      submission: { select: { id: true, articleTitle: true } },
      reviewer: { select: { id: true, name: true, email: true } },
    },
  })
  return NextResponse.json({ review }, { status: 201 })
}
