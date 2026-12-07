
import type { Request, Response } from "express";

import {
  getMyCompletions as getCompletionsService,
  completeLesson,
  removeCompletion
} from "./lessonCompletionService.js";

// GET completed lessons in a course
export const getMyCompletions = async (
  req: Request,
  res: Response
) => {
  try {
    if (req.studentId === undefined) {
      return res.status(403).json({
        message: "Only students can view lesson progress"
      });
    }

    const courseId = Number(req.params.courseId);

    const completions = await getCompletionsService(
      req.studentId,
      courseId
    );

    return res.status(200).json({ completions });

  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Internal server error";

    if (message === "Invalid course ID") {
      return res.status(400).json({ message });
    }

    console.error("Get lesson completions error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// POST mark a lesson as completed
export const markLessonCompleted = async (
  req: Request,
  res: Response
) => {
  try {
    if (req.studentId === undefined) {
      return res.status(403).json({
        message: "Only students can complete lessons"
      });
    }

    const courseId = req.body.course_id;
    const lessonNo = req.body.lesson_no;

    const completion = await completeLesson(
      req.studentId,
      courseId,
      lessonNo
    );

    if (!completion) {
      return res.status(400).json({
        message: "You must be enrolled in the course and the lesson must exist"
      });
    }

    return res.status(201).json({
      message: "Lesson completed successfully",
      completion
    });

  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "This lesson has already been completed"
      });
    }

    const message = error instanceof Error
      ? error.message
      : "Internal server error";

    if (
      message === "Invalid course ID" ||
      message === "Invalid lesson number"
    ) {
      return res.status(400).json({ message });
    }

    console.error("Complete lesson error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// DELETE remove a lesson completion
export const removeLessonCompletion = async (
  req: Request,
  res: Response
) => {
  try {
    if (req.studentId === undefined) {
      return res.status(403).json({
        message: "Only students can modify lesson progress"
      });
    }

    const courseId = Number(req.params.courseId);
    const lessonNo = Number(req.params.lessonNo);

    const completion = await removeCompletion(
      req.studentId,
      courseId,
      lessonNo
    );

    if (!completion) {
      return res.status(404).json({
        message: "Lesson completion not found"
      });
    }

    return res.status(200).json({
      message: "Lesson completion removed successfully"
    });

  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Internal server error";

    if (
      message === "Invalid course ID" ||
      message === "Invalid lesson number"
    ) {
      return res.status(400).json({ message });
    }

    console.error("Remove lesson completion error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};
