
import { Router } from "express";

import {
  getMyQuizAttempts,
  createQuizAttempt
} from "./quizAttemptController.js";

const router = Router();

router.get("/", getMyQuizAttempts);

router.post("/", createQuizAttempt);

export default router;
