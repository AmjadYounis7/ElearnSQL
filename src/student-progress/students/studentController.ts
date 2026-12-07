
import type { Request, Response } from "express";

import {
  getStudentProfile,
  updateStudentProfile
} from "./studentService.js";

// GET student's profile
export const getMyProfile = async (
  req: Request,
  res: Response
) => {
  try {
    if (req.studentId === undefined) {
      return res.status(403).json({
        message: "Only students can access this profile"
      });
    }

    const student = await getStudentProfile(req.studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    return res.status(200).json({ student });

  } catch (error) {
    console.error("Get student profile error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// PUT update student's profile
export const updateMyProfile = async (
  req: Request,
  res: Response
) => {
  try {
    if (req.studentId === undefined) {
      return res.status(403).json({
        message: "Only students can update this profile"
      });
    }

    const student = await updateStudentProfile(
      req.studentId,
      req.body.full_name
    );

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      student
    });

  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Internal server error";

    if (message !== "Internal server error") {
      return res.status(400).json({ message });
    }

    console.error("Update student profile error:", error);

    return res.status(500).json({ message });
  }
};
