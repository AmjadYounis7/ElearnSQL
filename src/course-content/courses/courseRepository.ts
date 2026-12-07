
import { pool } from '../../db/database.js';

// CREATE a course
export async function createCourse(
    instructorId: number,
    courseCode: string,
    title: string,
    description: string | null
) {
    const result = await pool.query(
        `INSERT INTO courses 
         (instructor_id, course_code, title, description)
         VALUES ($1, $2, $3, $4)
         RETURNING course_id, instructor_id, course_code, title, description`,
        [instructorId, courseCode, title, description]
    );

    return result.rows[0];
}

// READ all courses with pagination
export async function getAllCourses(
    limit: number,
    offset: number
) {
    const result = await pool.query(
        `SELECT course_id, instructor_id, course_code, title, description
         FROM courses
         ORDER BY course_id
         LIMIT $1 OFFSET $2`,
        [limit, offset]
    );

    return result.rows;
}

// READ one course by ID
export async function getCourseById(id: number) {
    const result = await pool.query(
        `SELECT course_id, instructor_id, course_code, title, description
         FROM courses
         WHERE course_id = $1`,
        [id]
    );

    return result.rows[0];
}

// UPDATE a course
export async function updateCourse(
    id: number,
    instructorId: number,
    courseCode: string,
    title: string,
    description: string | null
) {
    const result = await pool.query(
        `UPDATE courses
         SET instructor_id = $1,
             course_code = $2,
             title = $3,
             description = $4
         WHERE course_id = $5
         RETURNING course_id, instructor_id, course_code, title, description`,
        [instructorId, courseCode, title, description, id]
    );

    return result.rows[0];
}

// DELETE a course
export async function deleteCourse(id: number) {
    const result = await pool.query(
        `DELETE FROM courses
         WHERE course_id = $1`,
        [id]
    );

    return result.rowCount;
}

// COUNT courses for pagination
export async function countCourses() {
    const result = await pool.query(
        'SELECT COUNT(*) AS total FROM courses'
    );

    return Number(result.rows[0].total);
}
