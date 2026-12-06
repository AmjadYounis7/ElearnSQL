
import { Router } from "express";

import {
  getMyQuizAttempts,
  createQuizAttempt
} from "./quizAttemptController";

import { requireAuth } from "../../middleware/requireAuth";

const router = Router();

router.get("/", requireAuth, getMyQuizAttempts);

router.post("/", requireAuth, createQuizAttempt);

export default router;
