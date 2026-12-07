
import { Router } from "express";

import {
  getMyEnrollments,
  createMyEnrollment,
  withdrawFromCourse
} from "./enrollmentController.js";

const router = Router();

router.get("/", getMyEnrollments);

router.post("/", createMyEnrollment);

router.delete("/:courseId", withdrawFromCourse);

export default router;
