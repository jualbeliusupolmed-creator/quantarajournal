import { prisma } from './prisma'

export async function getSettings() {
  let settings = await prisma.journalSetting.findFirst()
  if (!settings) {
    settings = await prisma.journalSetting.create({
      data: {
        journalName: 'Quantara Journal',
        primaryColor: '#059669',
        apcAmount: 0,
      },
    })
  }
  return settings
}
