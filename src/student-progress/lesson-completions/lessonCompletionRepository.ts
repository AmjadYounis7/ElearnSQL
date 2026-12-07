
import { pool } from "../../db/database.js";

// Get completed lessons for a student in a course
export const getStudentCompletions = async (
  studentId: number,
  courseId: number
) => {
  const result = await pool.query(
    `SELECT *
     FROM lesson_completions
     WHERE student_id = $1 AND course_id = $2
     ORDER BY lesson_no`,
    [studentId, courseId]
  );

  return result.rows;
};

// Create a lesson completion
export const createLessonCompletion = async (
  studentId: number,
  courseId: number,
  lessonNo: number
) => {
  const result = await pool.query(
    `INSERT INTO lesson_completions
       (student_id, course_id, lesson_no)
     SELECT $1, $2, $3
     WHERE EXISTS (
       SELECT 1 FROM enrollments
       WHERE student_id = $1 AND course_id = $2
     )
     AND EXISTS (
       SELECT 1 FROM lessons
       WHERE course_id = $2 AND lesson_no = $3
     )
     RETURNING *`,
    [studentId, courseId, lessonNo]
  );

  return result.rows[0];
};

// Delete a lesson completion
export const deleteLessonCompletion = async (
  studentId: number,
  courseId: number,
  lessonNo: number
) => {
  const result = await pool.query(
    `DELETE FROM lesson_completions
     WHERE student_id = $1
       AND course_id = $2
       AND lesson_no = $3
     RETURNING *`,
    [studentId, courseId, lessonNo]
  );

  return result.rows[0];
};
