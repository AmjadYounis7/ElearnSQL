import type { RequestHandler } from 'express'
import { pool } from '../db/database.js'

type Role = 'student' | 'instructor' | 'admin'

async function findAccountRole(accountId: number) {
  const result = await pool.query<{ role: Role }>(
    `SELECT CASE
       WHEN student_id IS NOT NULL THEN 'student'
       WHEN instructor_id IS NOT NULL THEN 'instructor'
       WHEN admin_id IS NOT NULL THEN 'admin'
     END AS role
     FROM accounts
     WHERE account_id = $1`,
    [accountId]
  )

  return result.rows[0]?.role
}

export const authorize = (...allowedRoles: Role[]): RequestHandler => {
  return async (req, res, next) => {
    if (req.userId === undefined) {
      res.status(401).json({ message: 'Please log in.' })
      return
    }

    try {
      const role = await findAccountRole(req.userId)

      if (!role) {
        res.status(401).json({ message: 'Please log in.' })
        return
      }

      if (!allowedRoles.includes(role)) {
        res.status(403).json({ message: 'Permission denied.' })
        return
      }

      return next()
    } catch (error) {
      next(error)
    }
  }
}