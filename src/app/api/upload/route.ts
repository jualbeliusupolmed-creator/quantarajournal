import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const submissionId = parseInt(formData.get('submissionId') as string)
    const type = formData.get('type') as string // 'documents' or 'assets'

    if (!submissionId || !type) {
      return NextResponse.json({ error: 'Invalid' }, { status: 400 })
    }

    const submission = await prisma.submission.findUnique({ where: { id: submissionId } })
    if (!submission) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const files = formData.getAll('files') as File[]
    const uploadDir = join(process.cwd(), 'public', 'uploads', type === 'assets' ? 'assets' : 'submissions')
    await mkdir(uploadDir, { recursive: true })

    if (type === 'assets') {
      for (const file of files) {
        if (file && file.size > 0) {
          const bytes = await file.arrayBuffer()
          const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
          await writeFile(join(uploadDir, safeName), Buffer.from(bytes))
          await prisma.submissionAsset.create({
            data: {
              submissionId,
              filePath: `/uploads/assets/${safeName}`,
              fileName: file.name,
            },
          })
        }
      }
    } else {
      const existing: string[] = submission.uploadedFiles ? JSON.parse(submission.uploadedFiles) : []
      for (const file of files) {
        if (file && file.size > 0) {
          const bytes = await file.arrayBuffer()
          const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
          await writeFile(join(uploadDir, safeName), Buffer.from(bytes))
          existing.push(`/uploads/submissions/${safeName}`)
        }
      }
      await prisma.submission.update({
        where: { id: submissionId },
        data: { uploadedFiles: JSON.stringify(existing) },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
