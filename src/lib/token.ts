import { randomBytes } from 'crypto'

export function generateToken(length = 40) {
  return randomBytes(length).toString('hex').slice(0, length)
}

export function generateInvoiceNumber() {
  const date = new Date()
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const rand = randomBytes(3).toString('hex').toUpperCase()
  return `QJ/${y}${m}${d}/${rand}`
}
