import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateToken } from '@/lib/token'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()

    const articleTitle = formData.get('articleTitle') as string
    const authorNames = formData.get('authorNames') as string
    const institution = formData.get('institution') as string
    const email = formData.get('email') as string
    const phoneNumber = formData.get('phoneNumber') as string
    const password = formData.get('password') as string
    const adminRequest = formData.get('adminRequest') as string
    const signatureData = formData.get('signatureData') as string

    if (!articleTitle || !authorNames || !institution || !email || !phoneNumber || !password || !signatureData) {
      return NextResponse.json({ error: 'Semua field wajib diisi.' }, { status: 400 })
    }

    const files = formData.getAll('uploadedFiles') as File[]
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'submissions')
    await mkdir(uploadDir, { recursive: true })

    const filePaths: string[] = []
    for (const file of files) {
      if (file && file.size > 0) {
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)
        const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
        await writeFile(join(uploadDir, safeName), buffer)
        filePaths.push(`/uploads/submissions/${safeName}`)
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const trackingToken = generateToken(40)

    const submission = await prisma.submission.create({
      data: {
        articleTitle,
        authorNames,
        institution,
        email,
        phoneNumber,
        password: hashedPassword,
        uploadedFiles: JSON.stringify(filePaths),
        signatureData,
        authorNotes: adminRequest || null,
        status: 'submitted',
        trackingToken,
        progressStatus: 'belum_selesai',
      },
    })

    const settings = await prisma.journalSetting.findFirst()
    const adminWA = (settings?.supportWhatsapp || '628123456789').replace(/[^0-9]/g, '')

    const waMessage = `*PESANAN DARI WEB - QUANTARA JOURNAL*\n\nHalo Admin, saya baru saja mengirimkan naskah melalui website.\n\n📑 *Detail Naskah:*\n• Judul: ${articleTitle}\n• Penulis: ${authorNames}\n• Institusi: ${institution}\n• Email: ${email}\n• No. HP: ${phoneNumber}\n\n${adminRequest ? `✉️ *Catatan Tambahan:*\n${adminRequest}\n\n` : ''}🔗 *Link Lacak Naskah:*\n${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/track\n\n_Mohon segera diproses, terima kasih!_`

    const waUrl = `https://wa.me/${adminWA}?text=${encodeURIComponent(waMessage)}`

    return NextResponse.json({ success: true, submissionId: submission.id, waUrl }, { status: 201 })
  } catch (error) {
    console.error('Submission error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server.' }, { status: 500 })
  }
}
