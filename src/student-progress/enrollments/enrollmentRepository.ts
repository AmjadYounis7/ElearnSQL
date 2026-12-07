
import { pool } from "../../db/database.js";

// Get all courses enrolled by a student
export const getStudentEnrollments = async (studentId: number) => {
  const result = await pool.query(
    `SELECT
       e.student_id,
       e.course_id,
       e.enrolled_at,
       c.course_code,
       c.title,
       c.description
     FROM enrollments e
     JOIN courses c ON e.course_id = c.course_id
     WHERE e.student_id = $1
     ORDER BY e.enrolled_at DESC`,
    [studentId]
  );

  return result.rows;
};

// Check whether a course exists
export const getCourseById = async (courseId: number) => {
  const result = await pool.query(
    `SELECT course_id
     FROM courses
     WHERE course_id = $1`,
    [courseId]
  );

  return result.rows[0];
};

// Create an enrollment
export const createEnrollment = async (
  studentId: number,
  courseId: number
) => {
  const result = await pool.query(
    `INSERT INTO enrollments (student_id, course_id)
     VALUES ($1, $2)
     RETURNING *`,
    [studentId, courseId]
  );

  return result.rows[0];
};

// Delete an enrollment
export const deleteEnrollment = async (
  studentId: number,
  courseId: number
) => {
  const result = await pool.query(
    `DELETE FROM enrollments
     WHERE student_id = $1 AND course_id = $2
     RETURNING *`,
    [studentId, courseId]
  );

  return result.rows[0];
};
