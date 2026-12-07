import authRoutes from './auth/authRoutes.js'
import express from 'express'
import cookieParser from "cookie-parser";
import { errorHandler } from './middleware/errorHandler.js'
import { studentProgressRoutes } from './student-progress/studentProgressRoutes.js'
import { courseContentRoutes } from './course-content/courseContentRoutes.js'
import { authenticate } from './middleware/authenticate.js'

export const app = express()

app.use(express.json())
app.use(cookieParser());
app.use('/api/auth', authRoutes)
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api', studentProgressRoutes)
app.use('/api', authenticate, courseContentRoutes)
app.use(errorHandler)
