
import { Router } from "express";

import {
  getMyEnrollments,
  createMyEnrollment,
  withdrawFromCourse
} from "./enrollmentController";

import { requireAuth } from "../../middleware/requireAuth";

const router = Router();

router.get("/", requireAuth, getMyEnrollments);

router.post("/", requireAuth, createMyEnrollment);

router.delete("/:courseId", requireAuth, withdrawFromCourse);

export default router;
