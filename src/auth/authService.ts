import { findAccountByEmail } from './authRepository.js'
import * as argon2 from 'argon2'

export async function hashPassword(password: string) {
  return argon2.hash(password)
}
export async function checkLogin(email: string, password: string) {
  const account = await findAccountByEmail(email)

  if (!account) {
    return null
  }

  const passwordMatches = await argon2.verify(account.password_hash, password)

  if (!passwordMatches) {
    return null
  }

  return { account_id: account.account_id, email: account.email }
}