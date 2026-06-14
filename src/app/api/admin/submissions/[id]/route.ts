import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'
import { generateInvoiceNumber } from '@/lib/token'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const submission = await prisma.submission.findUnique({
    where: { id: parseInt(id) },
    include: {
      reports: { orderBy: { createdAt: 'desc' } },
      messages: { orderBy: { createdAt: 'asc' } },
      assets: { orderBy: { createdAt: 'desc' } },
      invoices: { orderBy: { createdAt: 'desc' } },
      reviews: { include: { reviewer: { select: { id: true, name: true, email: true } } } },
      issue: { select: { id: true, volume: true, number: true, year: true, title: true } },
    },
  })
  if (!submission) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ submission })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const {
    status, adminNotes, apcAmount, apcStatus, progressStatus,
    progressNotes, progressPercentage, issueId,
    reportText, invoiceAmount, adminMessage,
  } = body

  const updateData: Record<string, unknown> = {}
  if (status !== undefined) updateData.status = status
  if (adminNotes !== undefined) updateData.adminNotes = adminNotes
  if (apcAmount !== undefined) updateData.apcAmount = parseFloat(apcAmount)
  if (apcStatus !== undefined) updateData.apcStatus = apcStatus
  if (progressStatus !== undefined) updateData.progressStatus = progressStatus
  if (progressNotes !== undefined) updateData.progressNotes = progressNotes
  if (progressPercentage !== undefined) updateData.progressPercentage = parseInt(progressPercentage)
  if (issueId !== undefined) updateData.issueId = issueId ? parseInt(issueId) : null

  const submission = await prisma.submission.update({
    where: { id: parseInt(id) },
    data: updateData,
  })

  if (reportText) {
    await prisma.submissionReport.create({
      data: { submissionId: parseInt(id), reportText },
    })
  }

  if (adminMessage) {
    await prisma.submissionMessage.create({
      data: { submissionId: parseInt(id), sender: 'admin', message: adminMessage },
    })
  }

  if (invoiceAmount) {
    const amount = parseFloat(invoiceAmount)
    const invoiceNumber = generateInvoiceNumber()
    await prisma.submissionInvoice.create({
      data: {
        submissionId: parseInt(id),
        invoiceNumber,
        amount,
        status: 'unpaid',
      },
    })
  }

  return NextResponse.json({ submission })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await prisma.submission.delete({ where: { id: parseInt(id) } })
  return NextResponse.json({ success: true })
}
