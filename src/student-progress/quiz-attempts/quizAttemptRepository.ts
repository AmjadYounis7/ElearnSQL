
import { pool } from "../../db/database.js";

// Get all quiz attempts made by a student
export const getStudentQuizAttempts = async (
  studentId: number
) => {
  const result = await pool.query(
    `SELECT
       qa.student_id,
       qa.course_id,
       qa.quiz_no,
       qa.attempt_no,
       qa.score,
       qa.submitted_at,
       q.title AS quiz_title
     FROM quiz_attempts qa
     JOIN quizzes q
       ON qa.course_id = q.course_id
       AND qa.quiz_no = q.quiz_no
     WHERE qa.student_id = $1
     ORDER BY qa.submitted_at DESC`,
    [studentId]
  );

  return result.rows;
};

// Check whether a student is enrolled
export const checkStudentEnrollment = async (
  studentId: number,
  courseId: number
) => {
  const result = await pool.query(
    `SELECT *
     FROM enrollments
     WHERE student_id = $1 AND course_id = $2`,
    [studentId, courseId]
  );

  return result.rows[0];
};

// Check whether a quiz exists
export const getQuizById = async (
  courseId: number,
  quizNo: number
) => {
  const result = await pool.query(
    `SELECT *
     FROM quizzes
     WHERE course_id = $1 AND quiz_no = $2`,
    [courseId, quizNo]
  );

  return result.rows[0];
};

// Get the next attempt number
export const getNextAttemptNumber = async (
  studentId: number,
  courseId: number,
  quizNo: number
) => {
  const result = await pool.query(
    `SELECT COALESCE(MAX(attempt_no), 0) + 1 AS next_attempt
     FROM quiz_attempts
     WHERE student_id = $1
       AND course_id = $2
       AND quiz_no = $3`,
    [studentId, courseId, quizNo]
  );

  return Number(result.rows[0].next_attempt);
};

// Insert a new quiz attempt
export const createQuizAttempt = async (
  studentId: number,
  courseId: number,
  quizNo: number,
  attemptNo: number,
  score: number
) => {
  const result = await pool.query(
    `INSERT INTO quiz_attempts
       (student_id, course_id, quiz_no, attempt_no, score)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [studentId, courseId, quizNo, attemptNo, score]
  );

  return result.rows[0];
};
