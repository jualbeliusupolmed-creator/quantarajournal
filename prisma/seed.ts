import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'
dotenv.config()

const prisma = new PrismaClient()

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: 'admin@quantara.id' } })
  if (!existing) {
    await prisma.user.create({
      data: {
        name: 'Admin Quantara',
        email: 'admin@quantara.id',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin',
      },
    })
    console.log('✅ Admin user created: admin@quantara.id / admin123')
  } else {
    console.log('ℹ️  Admin user already exists')
  }

  const settingsCount = await prisma.journalSetting.count()
  if (settingsCount === 0) {
    await prisma.journalSetting.create({
      data: {
        journalName: 'Quantara Journal',
        journalTagline: 'Pusat publikasi riset ilmiah terkemuka dengan sistem penelaahan sejawat yang transparan dan cepat.',
        primaryColor: '#059669',
        apcAmount: 500000,
        reviewMinDays: 14,
        reviewMaxDays: 60,
        accreditationRank: 'Sinta 2',
      },
    })
    console.log('✅ Default journal settings created')
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
