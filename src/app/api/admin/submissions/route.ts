import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = 20
  const search = searchParams.get('search') || ''

  const where = search
    ? {
        OR: [
          { articleTitle: { contains: search } },
          { authorNames: { contains: search } },
          { email: { contains: search } },
        ],
      }
    : {}

  const [submissions, total] = await Promise.all([
    prisma.submission.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true, articleTitle: true, authorNames: true, institution: true,
        email: true, status: true, apcStatus: true, submittedAt: true,
        progressStatus: true, updatedAt: true,
      },
    }),
    prisma.submission.count({ where }),
  ])

  return NextResponse.json({ submissions, total, page, pages: Math.ceil(total / limit) })
}
