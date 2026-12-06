import type { Request, Response } from 'express'
import { createStudentAccount } from './authRepository.js'
import { registerSchema, loginSchema } from './authValidation.js'
import { hashPassword, checkLogin } from './authService.js'
import jwt from 'jsonwebtoken'


export async function register(req: Request, res: Response) {
  const result = registerSchema.safeParse(req.body)

  if (!result.success) {
    res.status(400).json({ message: result.error.issues[0].message })
    return
  }

  const { full_name, email, password } = result.data

  try {
    const passwordHash = await hashPassword(password)
    const account = await createStudentAccount(full_name, email, passwordHash)

    res.status(201).json({ message: 'Student account created', account })
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === '23505') {
      res.status(409).json({ message: 'Email already registered' })
      return
    }

    throw error
  }
}

export async function login(req: Request, res: Response) {
  const result = loginSchema.safeParse(req.body)

  if (!result.success) {
    res.status(400).json({ message: result.error.issues[0].message })
    return
  }

  const { email, password } = result.data
  const account = await checkLogin(email, password)

  if (!account) {
    res.status(401).json({ message: 'Invalid email or password' })
    return
  }

const secret = process.env.JWT_SECRET
const expiresIn = Number(process.env.JWT_EXPIRES_IN_SECONDS)

if (!secret || !Number.isSafeInteger(expiresIn) || expiresIn <= 0) {
  throw new Error('Check JWT_SECRET and JWT_EXPIRES_IN_SECONDS in .env')
}

const token = jwt.sign(
  { userId: account.account_id },
  secret,
  { algorithm: 'HS256', expiresIn }
)

res.cookie('session', token, {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: expiresIn * 1000
})
  res.status(200).json({ message: 'Logged in', account })
}

export function logout(_req: Request, res: Response) {
  res.clearCookie('session', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })

  res.status(200).json({ message: 'Logged out' })
}