
import { HttpError } from '../../errors/httpError.js';

import {
    createQuiz,
    getAllQuizzes,
    getQuizById,
    updateQuiz,
    deleteQuiz,
    countQuizzes
} from './quizRepository.js';

import {
    getCourseById
} from '../courses/courseRepository.js';

// Validate positive integer IDs
function validId(value: unknown): value is number {
    return typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 2147483647;
}

// Read the composite primary key from the URL
function parseId(rawId: string) {

    const parts = rawId.split('-');

    if (parts.length !== 2 ||
        !parts.every(part => /^[0-9]+$/.test(part))) {

        throw new HttpError(
            400,
            'Use courseId-quizNo as the ID'
        );
    }

    const courseId = Number(parts[0]);
    const quizNo = Number(parts[1]);

    if (!validId(courseId) || !validId(quizNo)) {
        throw new HttpError(400, 'Invalid quiz ID');
    }

    return { courseId, quizNo };
}

// Validate quiz information
function validateQuiz(
    body: unknown,
    creating: boolean
) {
    if (typeof body !== 'object' ||
        body === null ||
        Array.isArray(body)) {

        throw new HttpError(400, 'Invalid request body');
    }

    const {
        course_id,
        quiz_no,
        title,
        is_final
    } = body as Record<string, unknown>;

    if (typeof title !== 'string' || !title.trim()) {
        throw new HttpError(400, 'Title is required');
    }

    if (creating &&
        (!validId(course_id) || !validId(quiz_no))) {

        throw new HttpError(
            400,
            'Invalid course ID or quiz number'
        );
    }

    if (is_final !== undefined &&
        typeof is_final !== 'boolean') {

        throw new HttpError(
            400,
            'is_final must be a boolean'
        );
    }

    if (!creating && typeof is_final !== 'boolean') {
        throw new HttpError(
            400,
            'is_final is required for update'
        );
    }

    return {
        title: title.trim(),
        courseId: course_id,
        quizNo: quiz_no,
        isFinal: is_final === true
    };
}

// Handle PostgreSQL errors
function handleDatabaseError(error: unknown): never {

    if (typeof error === 'object' &&
        error !== null &&
        'code' in error) {

        if (error.code === '23505') {
            throw new HttpError(
                409,
                'Quiz number already exists or course already has a final quiz'
            );
        }

        if (error.code === '23503') {
            throw new HttpError(
                409,
                'Related record conflict'
            );
        }
    }

    throw error;
}

// CREATE
export async function createQuizService(body: unknown) {

    const data = validateQuiz(body, true);

    const courseId = data.courseId;
    const quizNo = data.quizNo;

    if (!validId(courseId) || !validId(quizNo)) {
        throw new HttpError(400, 'Invalid key');
    }

    const course = await getCourseById(courseId);

    if (!course) {
        throw new HttpError(400, 'Course does not exist');
    }

    try {
        return await createQuiz(
            courseId,
            quizNo,
            data.title,
            data.isFinal
        );

    } catch (error) {
        handleDatabaseError(error);
    }
}

// READ ALL
export async function getAllQuizzesService(
    page: number,
    limit: number
) {
    if (!Number.isSafeInteger(page) || page < 1) {
        throw new HttpError(400, 'Invalid page');
    }

    if (!Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100) {

        throw new HttpError(400, 'Invalid limit');
    }

    const offset = (page - 1) * limit;

    if (!Number.isSafeInteger(offset)) {
        throw new HttpError(400, 'Page is too large');
    }

    const data = await getAllQuizzes(limit, offset);

    const total = await countQuizzes();

    return {
        data,
        pagination: {
            total,
            page,
            totalPages: Math.ceil(total / limit)
        }
    };
}

// READ BY ID
export async function getQuizByIdService(rawId: string) {

    const { courseId, quizNo } = parseId(rawId);

    const record = await getQuizById(
        courseId,
        quizNo
    );

    if (!record) {
        throw new HttpError(404, 'Quiz not found');
    }

    return record;
}

// UPDATE
export async function updateQuizService(
    rawId: string,
    body: unknown
) {
    const { courseId, quizNo } = parseId(rawId);

    const data = validateQuiz(body, false);

    // Do not allow the primary key to change
    if ((data.courseId !== undefined &&
         data.courseId !== courseId) ||
        (data.quizNo !== undefined &&
         data.quizNo !== quizNo)) {

        throw new HttpError(
            400,
            'Primary key cannot be changed'
        );
    }

    try {
        const record = await updateQuiz(
            courseId,
            quizNo,
            data.title,
            data.isFinal
        );

        if (!record) {
            throw new HttpError(404, 'Quiz not found');
        }

        return record;

    } catch (error) {
        handleDatabaseError(error);
    }
}

// DELETE
export async function deleteQuizService(rawId: string) {

    const { courseId, quizNo } = parseId(rawId);

    try {
        const deleted = await deleteQuiz(
            courseId,
            quizNo
        );

        if (!deleted) {
            throw new HttpError(404, 'Quiz not found');
        }

    } catch (error) {
        handleDatabaseError(error);
    }
}
