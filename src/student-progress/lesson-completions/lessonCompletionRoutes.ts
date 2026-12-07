
import { Router } from "express";

import {
  getMyCompletions,
  markLessonCompleted,
  removeLessonCompletion
} from "./lessonCompletionController.js";

const router = Router();

router.get("/:courseId", getMyCompletions);

router.post("/", markLessonCompleted);

router.delete(
  "/:courseId/:lessonNo",
  removeLessonCompletion
);

export default router;
