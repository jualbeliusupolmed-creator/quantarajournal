import { cookies } from 'next/headers'
import { prisma } from './prisma'

export const ADMIN_COOKIE = 'admin_session'

export async function getAdminSession() {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get(ADMIN_COOKIE)
  if (!sessionCookie) return null

  try {
    const [userId, token] = sessionCookie.value.split(':')
    const user = await prisma.user.findUnique({ where: { id: parseInt(userId) } })
    if (!user) return null
    const expected = Buffer.from(`${user.id}:${user.email}:${user.password}`).toString('base64')
    if (token !== expected) return null
    return user
  } catch {
    return null
  }
}

export function createSessionToken(user: { id: number; email: string; password: string }) {
  const token = Buffer.from(`${user.id}:${user.email}:${user.password}`).toString('base64')
  return `${user.id}:${token}`
}
