
import type { Request, Response } from "express";

import {
  getMyEnrollments as getEnrollmentsService,
  enrollStudent,
  withdrawStudent
} from "./enrollmentService.js";

// GET student's enrollments
export const getMyEnrollments = async (
  req: Request,
  res: Response
) => {
  try {
    if (req.studentId === undefined) {
      return res.status(403).json({
        message: "Only students can view enrollments"
      });
    }

    const enrollments = await getEnrollmentsService(req.studentId);

    return res.status(200).json({ enrollments });

  } catch (error) {
    console.error("Get enrollments error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// POST enroll in a course
export const createMyEnrollment = async (
  req: Request,
  res: Response
) => {
  try {
    if (req.studentId === undefined) {
      return res.status(403).json({
        message: "Only students can enroll in courses"
      });
    }

    const courseId = req.body.course_id;

    const enrollment = await enrollStudent(
      req.studentId,
      courseId
    );

    return res.status(201).json({
      message: "Successfully enrolled in course",
      enrollment
    });

  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "You are already enrolled in this course"
      });
    }

    const message = error instanceof Error
      ? error.message
      : "Internal server error";

    if (message === "Invalid course ID") {
      return res.status(400).json({ message });
    }

    if (message === "Course not found") {
      return res.status(404).json({ message });
    }

    console.error("Create enrollment error:", error);

    return res.status(500).json({ message: "Internal server error" });
  }
};

// DELETE withdraw from a course
export const withdrawFromCourse = async (
  req: Request,
  res: Response
) => {
  try {
    if (req.studentId === undefined) {
      return res.status(403).json({
        message: "Only students can withdraw from courses"
      });
    }

    const courseId = Number(req.params.courseId);

    const enrollment = await withdrawStudent(
      req.studentId,
      courseId
    );

    if (!enrollment) {
      return res.status(404).json({
        message: "Enrollment not found"
      });
    }

    return res.status(200).json({
      message: "Successfully withdrawn from course"
    });

  } catch (error: any) {
    if (error.code === "23503") {
      return res.status(409).json({
        message: "Cannot withdraw because learning records exist for this enrollment"
      });
    }

    const message = error instanceof Error
      ? error.message
      : "Internal server error";

    if (message === "Invalid course ID") {
      return res.status(400).json({ message });
    }

    console.error("Withdraw enrollment error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};
