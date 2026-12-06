import { Router } from "express";

import { instructorRoutes } from "./instructors/instructorRoutes.js";

export const courseContentRoutes = Router();

courseContentRoutes.use("/instructors", instructorRoutes);
