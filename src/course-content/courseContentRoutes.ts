
import { Router } from 'express';

import { instructorRoutes } from './instructors/instructorRoutes.js';

import { courseRoutes } from './courses/courseRoutes.js';

import { lessonRoutes } from './lessons/lessonRoutes.js';

import { quizRoutes } from './quizzes/quizRoutes.js';

export const courseContentRoutes = Router();

// Instructor endpoints
courseContentRoutes.use('/instructors', instructorRoutes);

// Course endpoints
courseContentRoutes.use('/courses', courseRoutes);

// Lesson endpoints
courseContentRoutes.use('/lessons', lessonRoutes);

// Quiz endpoints
courseContentRoutes.use('/quizzes', quizRoutes);
