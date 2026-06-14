import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'

export async function GET() {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let settings = await prisma.journalSetting.findFirst()
  if (!settings) {
    settings = await prisma.journalSetting.create({ data: {} })
  }
  return NextResponse.json({ settings })
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const formData = await req.formData()
  const data: Record<string, unknown> = {}

  const textFields = [
    'journalName', 'journalAbbrev', 'journalTagline', 'issnOnline', 'issnPrint',
    'publisher', 'website', 'email', 'about', 'scope', 'primaryColor', 'footerNote',
    'accreditationRank', 'accreditationNumber', 'accreditationYear', 'doiPrefix',
    'apcCurrency', 'companyTagline', 'companyAddress', 'companyPhone', 'companyNpwp',
    'bankName', 'bankAccountName', 'bankAccountNumber', 'invoiceNotes', 'invoiceTerms',
    'submissionAllowedFormats', 'supportWhatsapp', 'supportEmail', 'officeHours',
    'socialInstagram', 'socialTwitter', 'socialFacebook', 'socialLinkedin', 'socialYoutube',
  ]
  const numFields = ['apcAmount', 'submissionMaxFileMb', 'submissionMaxPages', 'reviewMinDays', 'reviewMaxDays']
  const boolFields = ['apcWaiverAvailable']

  for (const field of textFields) {
    const val = formData.get(field)
    if (val !== null) data[field] = val as string
  }
  for (const field of numFields) {
    const val = formData.get(field)
    if (val !== null) data[field] = parseFloat(val as string)
  }
  for (const field of boolFields) {
    const val = formData.get(field)
    if (val !== null) data[field] = val === 'true'
  }

  const uploadDir = join(process.cwd(), 'public', 'uploads', 'settings')
  await mkdir(uploadDir, { recursive: true })

  for (const fileField of ['logo', 'favicon', 'qrisImage']) {
    const file = formData.get(fileField) as File | null
    if (file && file.size > 0) {
      const bytes = await file.arrayBuffer()
      const safeName = `${fileField}-${Date.now()}${file.name.match(/\.[^.]+$/)?.[0] || ''}`
      await writeFile(join(uploadDir, safeName), Buffer.from(bytes))
      data[fileField] = `/uploads/settings/${safeName}`
    }
  }

  let settings = await prisma.journalSetting.findFirst()
  if (settings) {
    settings = await prisma.journalSetting.update({ where: { id: settings.id }, data })
  } else {
    settings = await prisma.journalSetting.create({ data })
  }

  return NextResponse.json({ settings })
}
