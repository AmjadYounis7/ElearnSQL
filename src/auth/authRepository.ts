import { pool } from '../db/database.js'

export async function createStudentAccount(
  fullName: string,
  email: string,
  passwordHash: string
) {
  const result = await pool.query(
    `WITH new_student AS (
       INSERT INTO students (full_name, email)
       VALUES ($1, $2)
       RETURNING student_id, email
     )
     INSERT INTO accounts (student_id, email, password_hash)
     SELECT student_id, email, $3 FROM new_student
     RETURNING account_id, student_id, email`,
    [fullName, email.toLowerCase(), passwordHash]
  ) 

  return result.rows[0]
}


export async function findAccountByEmail(email: string) {
  const result = await pool.query(
    `SELECT account_id, email, password_hash
     FROM accounts
     WHERE LOWER(email) = LOWER($1)`,
    [email]
  )

  return result.rows[0] ?? null
}