
import { Response } from "express";
import { AuthRequest } from "../../middleware/requireAuth";

import {
  getMyQuizAttempts as getAttemptsService,
  submitQuizAttempt as submitAttemptService
} from "./quizAttemptService";

// GET student's quiz attempts
export const getMyQuizAttempts = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (req.user?.role !== "student") {
      return res.status(403).json({
        message: "Only students can view quiz attempts"
      });
    }

    const attempts = await getAttemptsService(req.user.id);

    return res.status(200).json({ attempts });

  } catch (error) {
    console.error("Get quiz attempts error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// POST submit a quiz attempt
export const createQuizAttempt = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (req.user?.role !== "student") {
      return res.status(403).json({
        message: "Only students can submit quiz attempts"
      });
    }

    const attempt = await submitAttemptService(
      req.user.id,
      req.body.course_id,
      req.body.quiz_no,
      req.body.score
    );

    return res.status(201).json({
      message: "Quiz attempt submitted successfully",
      attempt
    });

  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Internal server error";

    if (
      message === "Invalid course ID" ||
      message === "Invalid quiz number" ||
      message === "Score must be between 0 and 100"
    ) {
      return res.status(400).json({ message });
    }

    if (message === "You must enroll in this course first") {
      return res.status(403).json({ message });
    }

    if (message === "Quiz not found") {
      return res.status(404).json({ message });
    }

    console.error("Submit quiz attempt error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};
