
import {
  getStudentCompletions,
  createLessonCompletion,
  deleteLessonCompletion
} from "./lessonCompletionRepository.js";

// Get completed lessons
export const getMyCompletions = async (
  studentId: number,
  courseId: number
) => {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error("Invalid course ID");
  }

  return await getStudentCompletions(studentId, courseId);
};

// Complete a lesson
export const completeLesson = async (
  studentId: number,
  courseId: number,
  lessonNo: number
) => {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error("Invalid course ID");
  }

  if (!Number.isInteger(lessonNo) || lessonNo <= 0) {
    throw new Error("Invalid lesson number");
  }

  return await createLessonCompletion(
    studentId,
    courseId,
    lessonNo
  );
};

// Remove a completion
export const removeCompletion = async (
  studentId: number,
  courseId: number,
  lessonNo: number
) => {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error("Invalid course ID");
  }

  if (!Number.isInteger(lessonNo) || lessonNo <= 0) {
    throw new Error("Invalid lesson number");
  }

  return await deleteLessonCompletion(
    studentId,
    courseId,
    lessonNo
  );
};
