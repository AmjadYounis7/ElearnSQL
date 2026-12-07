
import type { Request, Response } from 'express';

import { HttpError } from '../../errors/httpError.js';

import {
    createCourseService,
    getAllCoursesService,
    getCourseByIdService,
    updateCourseService,
    deleteCourseService
} from './courseService.js';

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
export async function createCourseController(
    req: Request,
    res: Response
) {
    const record = await createCourseService(req.body);

    res.status(201).json({
        data: record
    });
}

// READ ALL
export async function getAllCoursesController(
    req: Request,
    res: Response
) {
    const page = readPageValue(req.query.page, 1);
    const limit = readPageValue(req.query.limit, 10);

    const result = await getAllCoursesService(
        page,
        limit
    );

    res.status(200).json(result);
}

// READ BY ID
export async function getCourseByIdController(
    req: Request<{ id: string }>,
    res: Response
) {
    const record = await getCourseByIdService(
        req.params.id
    );

    res.status(200).json({
        data: record
    });
}

// UPDATE
export async function updateCourseController(
    req: Request<{ id: string }>,
    res: Response
) {
    const record = await updateCourseService(
        req.params.id,
        req.body
    );

    res.status(200).json({
        data: record
    });
}

// DELETE
export async function deleteCourseController(
    req: Request<{ id: string }>,
    res: Response
) {
    await deleteCourseService(req.params.id);

    res.status(204).send();
}
