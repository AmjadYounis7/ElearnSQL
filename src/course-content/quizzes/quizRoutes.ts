
import { Router } from 'express';

import { authorize } from '../../middleware/authorize.js';

import {
    createQuizController,
    getAllQuizzesController,
    getQuizByIdController,
    updateQuizController,
    deleteQuizController
} from './quizController.js';

export const quizRoutes = Router();

// CREATE - Admin only
quizRoutes.post(
    '/',
    authorize('admin'),
    createQuizController
);

// READ ALL
quizRoutes.get(
    '/',
    getAllQuizzesController
);

// READ BY ID
quizRoutes.get(
    '/:id',
    getQuizByIdController
);

// UPDATE - Admin only
quizRoutes.put(
    '/:id',
    authorize('admin'),
    updateQuizController
);

// DELETE - Admin only
quizRoutes.delete(
    '/:id',
    authorize('admin'),
    deleteQuizController
);
