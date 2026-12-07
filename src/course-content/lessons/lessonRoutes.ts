
import { Router } from 'express';

import { authorize } from '../../middleware/authorize.js';

import {
    createLessonController,
    getAllLessonsController,
    getLessonByIdController,
    updateLessonController,
    deleteLessonController
} from './lessonController.js';

export const lessonRoutes = Router();

// CREATE - Admin only
lessonRoutes.post(
    '/',
    authorize('admin'),
    createLessonController
);

// READ ALL
lessonRoutes.get(
    '/',
    getAllLessonsController
);

// READ BY ID
lessonRoutes.get(
    '/:id',
    getLessonByIdController
);

// UPDATE - Admin only
lessonRoutes.put(
    '/:id',
    authorize('admin'),
    updateLessonController
);

// DELETE - Admin only
lessonRoutes.delete(
    '/:id',
    authorize('admin'),
    deleteLessonController
);
