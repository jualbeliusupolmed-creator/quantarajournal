import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'

export async function GET() {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const issues = await prisma.issue.findMany({
    orderBy: [{ year: 'desc' }, { volume: 'desc' }, { number: 'desc' }],
    include: { _count: { select: { submissions: true } } },
  })
  return NextResponse.json({ issues })
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { volume, number, year, title, description, status, publishedAt } = body
  const issue = await prisma.issue.create({
    data: {
      volume: parseInt(volume),
      number: parseInt(number),
      year: parseInt(year),
      title: title || null,
      description: description || null,
      status: status || 'draft',
      publishedAt: publishedAt ? new Date(publishedAt) : null,
    },
  })
  return NextResponse.json({ issue }, { status: 201 })
}
