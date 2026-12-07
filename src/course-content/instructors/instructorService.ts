
import { HttpError } from '../../errors/httpError.js';

import {
    createInstructor,
    getAllInstructors,
    getInstructorById,
    updateInstructor,
    deleteInstructor,
    countInstructors
} from './instructorRepository.js';

// Validate the ID received from the URL
//"The purpose of parseId() is to convert the ID from a string to a number, validate that it is a positive integer within the PostgreSQL INTEGER range, and throw a 400 error if the ID is invalid."
function parseId(rawId: string) {

    const id = Number(rawId);

    if (!/^[0-9]+$/.test(rawId) ||
        !Number.isInteger(id) ||
        id < 1 ||
        id > 2147483647) {

        throw new HttpError(400, 'Invalid instructor ID');
    }

    return id;
}

// Validate instructor information
function validateInstructor(body: unknown) {

    if (typeof body !== 'object' ||
        body === null ||
        Array.isArray(body)) {

        throw new HttpError(400, 'Invalid request body');
    }

    const {
        full_name,
        email
    } = body as Record<string, unknown>;

    if (typeof full_name !== 'string' ||
        !full_name.trim()) {

        throw new HttpError(400, 'Full name is required');
    }

    if (typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

        throw new HttpError(400, 'Invalid email');
    }

    return {
        fullName: full_name.trim(),
        email: email.trim()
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
                'Instructor email already exists'
            );
        }

        if (error.code === '23503') {
            throw new HttpError(
                409,
                'Instructor is referenced by another record'
            );
        }
    }

    throw error;
}

// CREATE
export async function createInstructorService(body: unknown) {

    const data = validateInstructor(body);

    try {
        return await createInstructor(
            data.fullName,
            data.email
        );

    } catch (error) {
        handleDatabaseError(error);
    }
}

// READ ALL
export async function getAllInstructorsService(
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

    const data = await getAllInstructors(limit, offset);

    const total = await countInstructors();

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
export async function getInstructorByIdService(
    rawId: string
) {
    const id = parseId(rawId);

    const record = await getInstructorById(id);

    if (!record) {
        throw new HttpError(404, 'Instructor not found');
    }

    return record;
}

// UPDATE
export async function updateInstructorService(
    rawId: string,
    body: unknown
) {
    const id = parseId(rawId);

    const data = validateInstructor(body);

    try {
        const record = await updateInstructor(
            id,
            data.fullName,
            data.email
        );

        if (!record) {
            throw new HttpError(404, 'Instructor not found');
        }

        return record;

    } catch (error) {
        handleDatabaseError(error);
    }
}

// DELETE
export async function deleteInstructorService(
    rawId: string
) {
    const id = parseId(rawId);

    try {
        const deleted = await deleteInstructor(id);

        if (!deleted) {
            throw new HttpError(404, 'Instructor not found');
        }

    } catch (error) {
        handleDatabaseError(error);
    }
}
