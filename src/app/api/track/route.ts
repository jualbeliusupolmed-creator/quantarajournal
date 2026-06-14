import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  try {
    const { identifier, password } = await req.json()

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Email/HP dan kata sandi wajib diisi.' }, { status: 400 })
    }

    const allSubmissions = await prisma.submission.findMany({
      where: {
        OR: [
          { email: identifier },
          { phoneNumber: identifier },
        ],
      },
      orderBy: { createdAt: 'desc' },
    })

    const valid = []
    for (const sub of allSubmissions) {
      if (await bcrypt.compare(password, sub.password)) {
        valid.push(sub)
      }
    }

    if (valid.length === 0) {
      return NextResponse.json({ error: 'Data tidak ditemukan atau kata sandi salah.' }, { status: 401 })
    }

    return NextResponse.json({ submissions: valid })
  } catch (error) {
    console.error('Track error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server.' }, { status: 500 })
  }
}
