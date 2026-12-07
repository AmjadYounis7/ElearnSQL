
import type { Request, Response } from 'express';

import { HttpError } from '../../errors/httpError.js';

import {
    createLessonService,
    getAllLessonsService,
    getLessonByIdService,
    updateLessonService,
    deleteLessonService
} from './lessonService.js';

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
export async function createLessonController(
    req: Request,
    res: Response
) {
    const record = await createLessonService(req.body);

    res.status(201).json({
        data: record
    });
}

// READ ALL
export async function getAllLessonsController(
    req: Request,
    res: Response
) {
    const page = readPageValue(req.query.page, 1);
    const limit = readPageValue(req.query.limit, 10);

    const result = await getAllLessonsService(
        page,
        limit
    );

    res.status(200).json(result);
}

// READ BY ID
export async function getLessonByIdController(
    req: Request<{ id: string }>,
    res: Response
) {
    const record = await getLessonByIdService(
        req.params.id
    );

    res.status(200).json({
        data: record
    });
}

// UPDATE
export async function updateLessonController(
    req: Request<{ id: string }>,
    res: Response
) {
    const record = await updateLessonService(
        req.params.id,
        req.body
    );

    res.status(200).json({
        data: record
    });
}

// DELETE
export async function deleteLessonController(
    req: Request<{ id: string }>,
    res: Response
) {
    await deleteLessonService(req.params.id);

    res.status(204).send();
}
