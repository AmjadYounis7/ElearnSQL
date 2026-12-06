
import { Router } from "express";

import {
  getMyProfile,
  updateMyProfile
} from "./studentController";

import { requireAuth } from "../../middleware/requireAuth";

const router = Router();

router.get("/me", requireAuth, getMyProfile);

router.put("/me", requireAuth, updateMyProfile);

export default router;
