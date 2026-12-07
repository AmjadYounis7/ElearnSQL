
import { HttpError } from '../../errors/httpError.js';

import {
    createLesson,
    getAllLessons,
    getLessonById,
    updateLesson,
    deleteLesson,
    countLessons
} from './lessonRepository.js';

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
            'Use courseId-lessonNo as the ID'
        );
    }

    const courseId = Number(parts[0]);
    const lessonNo = Number(parts[1]);

    if (!validId(courseId) || !validId(lessonNo)) {
        throw new HttpError(400, 'Invalid lesson ID');
    }

    return { courseId, lessonNo };
}

// Validate lesson information
function validateLesson(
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
        lesson_no,
        title
    } = body as Record<string, unknown>;

    if (typeof title !== 'string' || !title.trim()) {
        throw new HttpError(400, 'Title is required');
    }

    if (creating &&
        (!validId(course_id) || !validId(lesson_no))) {

        throw new HttpError(
            400,
            'Invalid course ID or lesson number'
        );
    }

    return {
        title: title.trim(),
        courseId: course_id,
        lessonNo: lesson_no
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
                'Lesson number already exists in this course'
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
export async function createLessonService(body: unknown) {

    const data = validateLesson(body, true);

    const courseId = data.courseId;
    const lessonNo = data.lessonNo;

    if (!validId(courseId) || !validId(lessonNo)) {
        throw new HttpError(400, 'Invalid key');
    }

    const course = await getCourseById(courseId);

    if (!course) {
        throw new HttpError(400, 'Course does not exist');
    }

    try {
        return await createLesson(
            courseId,
            lessonNo,
            data.title
        );

    } catch (error) {
        handleDatabaseError(error);
    }
}

// READ ALL
export async function getAllLessonsService(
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

    const data = await getAllLessons(limit, offset);

    const total = await countLessons();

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
export async function getLessonByIdService(rawId: string) {

    const { courseId, lessonNo } = parseId(rawId);

    const record = await getLessonById(
        courseId,
        lessonNo
    );

    if (!record) {
        throw new HttpError(404, 'Lesson not found');
    }

    return record;
}

// UPDATE
export async function updateLessonService(
    rawId: string,
    body: unknown
) {
    const { courseId, lessonNo } = parseId(rawId);

    const data = validateLesson(body, false);

    // Do not allow the primary key to change
    if ((data.courseId !== undefined &&
         data.courseId !== courseId) ||
        (data.lessonNo !== undefined &&
         data.lessonNo !== lessonNo)) {

        throw new HttpError(
            400,
            'Primary key cannot be changed'
        );
    }

    try {
        const record = await updateLesson(
            courseId,
            lessonNo,
            data.title
        );

        if (!record) {
            throw new HttpError(404, 'Lesson not found');
        }

        return record;

    } catch (error) {
        handleDatabaseError(error);
    }
}

// DELETE
export async function deleteLessonService(rawId: string) {

    const { courseId, lessonNo } = parseId(rawId);

    try {
        const deleted = await deleteLesson(
            courseId,
            lessonNo
        );

        if (!deleted) {
            throw new HttpError(404, 'Lesson not found');
        }

    } catch (error) {
        handleDatabaseError(error);
    }
}
