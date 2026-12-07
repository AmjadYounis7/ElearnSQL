import { Router } from 'express'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import studentRoutes from './students/studentRoutes.js'
import enrollmentRoutes from './enrollments/enrollmentRoutes.js'
import lessonCompletionRoutes from './lesson-completions/lessonCompletionRoutes.js'
import quizAttemptRoutes from './quiz-attempts/quizAttemptRoutes.js'

export const studentProgressRoutes = Router()
const studentAccess = [authenticate, authorize('student')]

studentProgressRoutes.use('/students', studentAccess, studentRoutes)
studentProgressRoutes.use('/enrollments', studentAccess, enrollmentRoutes)
studentProgressRoutes.use('/lesson-completions', studentAccess, lessonCompletionRoutes)
studentProgressRoutes.use('/quiz-attempts', studentAccess, quizAttemptRoutes)
