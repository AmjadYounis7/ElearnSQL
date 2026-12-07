
import type { Request, Response } from 'express';

import { HttpError } from '../../errors/httpError.js';

import {
    createQuizService,
    getAllQuizzesService,
    getQuizByIdService,
    updateQuizService,
    deleteQuizService
} from './quizService.js';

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
export async function createQuizController(
    req: Request,
    res: Response
) {
    const record = await createQuizService(req.body);

    res.status(201).json({
        data: record
    });
}

// READ ALL
export async function getAllQuizzesController(
    req: Request,
    res: Response
) {
    const page = readPageValue(req.query.page, 1);
    const limit = readPageValue(req.query.limit, 10);

    const result = await getAllQuizzesService(
        page,
        limit
    );

    res.status(200).json(result);
}

// READ BY ID
export async function getQuizByIdController(
    req: Request<{ id: string }>,
    res: Response
) {
    const record = await getQuizByIdService(
        req.params.id
    );

    res.status(200).json({
        data: record
    });
}

// UPDATE
export async function updateQuizController(
    req: Request<{ id: string }>,
    res: Response
) {
    const record = await updateQuizService(
        req.params.id,
        req.body
    );

    res.status(200).json({
        data: record
    });
}

// DELETE
export async function deleteQuizController(
    req: Request<{ id: string }>,
    res: Response
) {
    await deleteQuizService(req.params.id);

    res.status(204).send();
}
