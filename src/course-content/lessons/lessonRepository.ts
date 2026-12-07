
import { pool } from '../../db/database.js';

// CREATE a lesson
export async function createLesson(
    courseId: number,
    lessonNo: number,
    title: string
) {
    const result = await pool.query(
        `INSERT INTO lessons (course_id, lesson_no, title)
         VALUES ($1, $2, $3)
         RETURNING course_id, lesson_no, title`,
        [courseId, lessonNo, title]
    );

    return result.rows[0];
}

// READ ALL lessons with pagination
export async function getAllLessons(
    limit: number,
    offset: number
) {
    const result = await pool.query(
        `SELECT course_id, lesson_no, title
         FROM lessons
         ORDER BY course_id, lesson_no
         LIMIT $1 OFFSET $2`,
        [limit, offset]
    );

    return result.rows;
}

// READ one lesson using composite primary key
export async function getLessonById(
    courseId: number,
    lessonNo: number
) {
    const result = await pool.query(
        `SELECT course_id, lesson_no, title
         FROM lessons
         WHERE course_id = $1 AND lesson_no = $2`,
        [courseId, lessonNo]
    );

    return result.rows[0];
}

// UPDATE a lesson
export async function updateLesson(
    courseId: number,
    lessonNo: number,
    title: string
) {
    const result = await pool.query(
        `UPDATE lessons
         SET title = $1
         WHERE course_id = $2 AND lesson_no = $3
         RETURNING course_id, lesson_no, title`,
        [title, courseId, lessonNo]
    );

    return result.rows[0];
}

// DELETE a lesson
export async function deleteLesson(
    courseId: number,
    lessonNo: number
) {
    const result = await pool.query(
        `DELETE FROM lessons
         WHERE course_id = $1 AND lesson_no = $2`,
        [courseId, lessonNo]
    );

    return result.rowCount;
}

// COUNT lessons for pagination
export async function countLessons() {
    const result = await pool.query(
        'SELECT COUNT(*) AS total FROM lessons'
    );

    return Number(result.rows[0].total);
}
