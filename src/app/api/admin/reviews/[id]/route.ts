import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const { status, recommendation, commentsToAuthor, commentsToEditor, completedAt } = body

  const updateData: Record<string, unknown> = {}
  if (status !== undefined) updateData.status = status
  if (recommendation !== undefined) updateData.recommendation = recommendation
  if (commentsToAuthor !== undefined) updateData.commentsToAuthor = commentsToAuthor
  if (commentsToEditor !== undefined) updateData.commentsToEditor = commentsToEditor
  if (completedAt !== undefined) updateData.completedAt = completedAt ? new Date(completedAt) : null

  const review = await prisma.review.update({
    where: { id: parseInt(id) },
    data: updateData,
  })
  return NextResponse.json({ review })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await prisma.review.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ success: true })
}
