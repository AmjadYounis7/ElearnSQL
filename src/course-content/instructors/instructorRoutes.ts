
import { Router } from 'express';

import { authorize } from '../../middleware/authorize.js';

import {
    createInstructorController,
    getAllInstructorsController,
    getInstructorByIdController,
    updateInstructorController,
    deleteInstructorController
} from './instructorController.js';

// Create instructor router
export const instructorRoutes = Router();

// CREATE - Admin only
instructorRoutes.post(
    '/',
    authorize('admin'),
    createInstructorController
);

// READ ALL
instructorRoutes.get(
    '/',
    getAllInstructorsController
);

// READ BY ID
instructorRoutes.get(
    '/:id',
    getInstructorByIdController
);

// UPDATE - Admin only
instructorRoutes.put(
    '/:id',
    authorize('admin'),
    updateInstructorController
);

// DELETE - Admin only
instructorRoutes.delete(
    '/:id',
    authorize('admin'),
    deleteInstructorController
);
