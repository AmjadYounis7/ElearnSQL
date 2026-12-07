
import { Router } from "express";

import {
  getMyProfile,
  updateMyProfile
} from "./studentController.js";

const router = Router();

router.get("/me", getMyProfile);

router.put("/me", updateMyProfile);

export default router;
