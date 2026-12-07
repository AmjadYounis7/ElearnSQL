
import { HttpError } from '../../errors/httpError.js';

import {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
    countCourses
} from './courseRepository.js';

import {
    getInstructorById
} from '../instructors/instructorRepository.js';

// Validate positive integer IDs
function validId(value: unknown): value is number {
    return typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 2147483647;
}

// Validate the ID received from the URL
function parseId(rawId: string) {
    const id = Number(rawId);

    if (!/^[0-9]+$/.test(rawId) ||
        !Number.isInteger(id) ||
        id < 1 ||
        id > 2147483647) {

        throw new HttpError(400, 'Invalid course ID');
    }

    return id;
}

// Validate course information
function validateCourse(body: unknown) {

    if (typeof body !== 'object' ||
        body === null ||
        Array.isArray(body)) {

        throw new HttpError(400, 'Invalid request body');
    }

    const {
        instructor_id,
        course_code,
        title,
        description
    } = body as Record<string, unknown>;

    if (!validId(instructor_id)) {
        throw new HttpError(400, 'Invalid instructor ID');
    }

    if (typeof course_code !== 'string' ||
        !course_code.trim()) {

        throw new HttpError(400, 'Course code is required');
    }

    if (typeof title !== 'string' || !title.trim()) {
        throw new HttpError(400, 'Title is required');
    }

    if (description !== undefined &&
        description !== null &&
        typeof description !== 'string') {

        throw new HttpError(
            400,
            'Description must be a string or null'
        );
    }

    return {
        instructorId: instructor_id,
        courseCode: course_code.trim(),
        title: title.trim(),
        description: description == null
            ? null
            : description.trim()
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
                'Course code already exists'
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
export async function createCourseService(body: unknown) {

    const data = validateCourse(body);

    const instructor = await getInstructorById(
        data.instructorId
    );

    if (!instructor) {
        throw new HttpError(
            400,
            'Instructor does not exist'
        );
    }

    try {
        return await createCourse(
            data.instructorId,
            data.courseCode,
            data.title,
            data.description
        );

    } catch (error) {
        handleDatabaseError(error);
    }
}

// READ ALL
export async function getAllCoursesService(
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

    const data = await getAllCourses(limit, offset);

    const total = await countCourses();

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
export async function getCourseByIdService(rawId: string) {

    const id = parseId(rawId);

    const record = await getCourseById(id);

    if (!record) {
        throw new HttpError(404, 'Course not found');
    }

    return record;
}

// UPDATE
export async function updateCourseService(
    rawId: string,
    body: unknown
) {
    const id = parseId(rawId);

    const data = validateCourse(body);

    const instructor = await getInstructorById(
        data.instructorId
    );

    if (!instructor) {
        throw new HttpError(
            400,
            'Instructor does not exist'
        );
    }

    try {
        const record = await updateCourse(
            id,
            data.instructorId,
            data.courseCode,
            data.title,
            data.description
        );

        if (!record) {
            throw new HttpError(404, 'Course not found');
        }

        return record;

    } catch (error) {
        handleDatabaseError(error);
    }
}

// DELETE
export async function deleteCourseService(rawId: string) {

    const id = parseId(rawId);

    try {
        const deleted = await deleteCourse(id);

        if (!deleted) {
            throw new HttpError(404, 'Course not found');
        }

    } catch (error) {
        handleDatabaseError(error);
    }
}
