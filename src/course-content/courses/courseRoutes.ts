
import { Router } from 'express';

import { authorize } from '../../middleware/authorize.js';

import {
    createCourseController,
    getAllCoursesController,
    getCourseByIdController,
    updateCourseController,
    deleteCourseController
} from './courseController.js';

export const courseRoutes = Router();

// CREATE - Admin only
courseRoutes.post(
    '/',
    authorize('admin'),
    createCourseController
);

// READ ALL
courseRoutes.get(
    '/',
    getAllCoursesController
);

// READ BY ID
courseRoutes.get(
    '/:id',
    getCourseByIdController
);

// UPDATE - Admin only
courseRoutes.put(
    '/:id',
    authorize('admin'),
    updateCourseController
);

// DELETE - Admin only
courseRoutes.delete(
    '/:id',
    authorize('admin'),
    deleteCourseController
);
