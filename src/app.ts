import authRoutes from './auth/authRoutes.js'
import express from 'express'
import cookieParser from "cookie-parser";
export const app = express()

app.use(express.json())
app.use(cookieParser());
app.use('/api/auth', authRoutes)
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})