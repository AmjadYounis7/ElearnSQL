
import type { Request, Response } from 'express';

import { HttpError } from '../../errors/httpError.js';

import {
    createInstructorService,
    getAllInstructorsService,
    getInstructorByIdService,
    updateInstructorService,
    deleteInstructorService
} from './instructorService.js';

// Read pagination parameters
function readPageValue(
    value: unknown,
    fallback: number
): number {

    if (value === undefined) {
        return fallback;
    }

    if (typeof value !== 'string' ||
        !/^[0-9]+$/.test(value)) {

        throw new HttpError(
            400,
            'Invalid pagination parameter'
        );
    }

    return Number(value);
}

// CREATE
export async function createInstructorController(
    req: Request,
    res: Response
) {
    const record = await createInstructorService(req.body);

    res.status(201).json({
        data: record
    });
}

// READ ALL
export async function getAllInstructorsController(
    req: Request,
    res: Response
) {
    const page = readPageValue(req.query.page, 1);
    const limit = readPageValue(req.query.limit, 10);

    const result = await getAllInstructorsService(
        page,
        limit
    );

    res.status(200).json(result);
}

// READ BY ID
export async function getInstructorByIdController(
    req: Request<{ id: string }>,
    res: Response
) {
    const record = await getInstructorByIdService(
        req.params.id
    );

    res.status(200).json({
        data: record
    });
}

// UPDATE
export async function updateInstructorController(
    req: Request<{ id: string }>,
    res: Response
) {
    const record = await updateInstructorService(
        req.params.id,
        req.body
    );

    res.status(200).json({
        data: record
    });
}

// DELETE
export async function deleteInstructorController(
    req: Request<{ id: string }>,
    res: Response
) {
    await deleteInstructorService(req.params.id);

    res.status(204).send();
}
