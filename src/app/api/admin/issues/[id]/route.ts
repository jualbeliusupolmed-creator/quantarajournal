import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const { volume, number, year, title, description, status, publishedAt } = body

  const updateData: Record<string, unknown> = {}
  if (volume !== undefined) updateData.volume = parseInt(volume)
  if (number !== undefined) updateData.number = parseInt(number)
  if (year !== undefined) updateData.year = parseInt(year)
  if (title !== undefined) updateData.title = title
  if (description !== undefined) updateData.description = description
  if (status !== undefined) updateData.status = status
  if (publishedAt !== undefined) updateData.publishedAt = publishedAt ? new Date(publishedAt) : null

  const issue = await prisma.issue.update({ where: { id: parseInt(id) }, data: updateData })
  return NextResponse.json({ issue })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await prisma.issue.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ success: true })
}
