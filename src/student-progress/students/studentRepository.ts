
import { pool } from "../../db/database.js";

// Get a student's profile
export const getStudentById = async (studentId: number) => {
  const result = await pool.query(
    `SELECT student_id, full_name, email
     FROM students
     WHERE student_id = $1`,
    [studentId]
  );

  return result.rows[0];
};

// Update a student's name
export const updateStudentName = async (
  studentId: number,
  fullName: string
) => {
  const result = await pool.query(
    `UPDATE students
     SET full_name = $1
     WHERE student_id = $2
     RETURNING student_id, full_name, email`,
    [fullName, studentId]
  );

  return result.rows[0];
};
