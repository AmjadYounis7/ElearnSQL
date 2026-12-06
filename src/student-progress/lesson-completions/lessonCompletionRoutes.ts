
import { Router } from "express";

import {
  getMyCompletions,
  markLessonCompleted,
  removeLessonCompletion
} from "./lessonCompletionController";

import { requireAuth } from "../../middleware/requireAuth";

const router = Router();

router.get("/:courseId", requireAuth, getMyCompletions);

router.post("/", requireAuth, markLessonCompleted);

router.delete(
  "/:courseId/:lessonNo",
  requireAuth,
  removeLessonCompletion
);

export default router;
