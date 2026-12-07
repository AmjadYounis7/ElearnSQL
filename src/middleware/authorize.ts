import type { RequestHandler } from 'express'
import { pool } from '../db/database.js'

type Role = 'student' | 'instructor' | 'admin'

declare global {
  namespace Express {
    interface Request {
      studentId?: number
    }
  }
}

async function findAccountRole(accountId: number) {
  const result = await pool.query<{ role: Role, student_id: number | null }>(
    `SELECT CASE
       WHEN student_id IS NOT NULL THEN 'student'
       WHEN instructor_id IS NOT NULL THEN 'instructor'
       WHEN admin_id IS NOT NULL THEN 'admin'
     END AS role, student_id
     FROM accounts
     WHERE account_id = $1`,
    [accountId]
  )

  return result.rows[0]
}

export const authorize = (...allowedRoles: Role[]): RequestHandler => {
  return async (req, res, next) => {
    if (req.userId === undefined) {
      res.status(401).json({ message: 'Please log in.' })
      return
    }

    try {
      const account = await findAccountRole(req.userId)

      if (!account) {
        res.status(401).json({ message: 'Please log in.' })
        return
      }

      if (!allowedRoles.includes(account.role)) {
        res.status(403).json({ message: 'Permission denied.' })
        return
      }

      req.studentId = account.student_id ?? undefined
      return next()
    } catch (error) {
      next(error)
    }
  }
}