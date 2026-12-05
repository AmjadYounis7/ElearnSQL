import { z } from 'zod'

const email = z.email({ error: 'Enter a valid email address' })

export const registerSchema = z.object({
  full_name: z.string().trim().min(1, 'Enter your full name'),
  email,
  password: z.string().min(8, 'Use at least 8 characters for your password')
})

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password')
})
