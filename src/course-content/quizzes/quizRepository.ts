
import { pool } from '../../db/database.js';

// CREATE a quiz
export async function createQuiz(
    courseId: number,
    quizNo: number,
    title: string,
    isFinal: boolean
) {
    const result = await pool.query(
        `INSERT INTO quizzes 
         (course_id, quiz_no, title, is_final)
         VALUES ($1, $2, $3, $4)
         RETURNING course_id, quiz_no, title, is_final`,
        [courseId, quizNo, title, isFinal]
    );

    return result.rows[0];
}

// READ ALL quizzes with pagination
export async function getAllQuizzes(
    limit: number,
    offset: number
) {
    const result = await pool.query(
        `SELECT course_id, quiz_no, title, is_final
         FROM quizzes
         ORDER BY course_id, quiz_no
         LIMIT $1 OFFSET $2`,
        [limit, offset]
    );

    return result.rows;
}

// READ one quiz using composite primary key
export async function getQuizById(
    courseId: number,
    quizNo: number
) {
    const result = await pool.query(
        `SELECT course_id, quiz_no, title, is_final
         FROM quizzes
         WHERE course_id = $1 AND quiz_no = $2`,
        [courseId, quizNo]
    );

    return result.rows[0];
}

// UPDATE a quiz
export async function updateQuiz(
    courseId: number,
    quizNo: number,
    title: string,
    isFinal: boolean
) {
    const result = await pool.query(
        `UPDATE quizzes
         SET title = $1, is_final = $2
         WHERE course_id = $3 AND quiz_no = $4
         RETURNING course_id, quiz_no, title, is_final`,
        [title, isFinal, courseId, quizNo]
    );

    return result.rows[0];
}

// DELETE a quiz
export async function deleteQuiz(
    courseId: number,
    quizNo: number
) {
    const result = await pool.query(
        `DELETE FROM quizzes
         WHERE course_id = $1 AND quiz_no = $2`,
        [courseId, quizNo]
    );

    return result.rowCount;
}

// COUNT quizzes for pagination
export async function countQuizzes() {
    const result = await pool.query(
        'SELECT COUNT(*) AS total FROM quizzes'
    );

    return Number(result.rows[0].total);
}
