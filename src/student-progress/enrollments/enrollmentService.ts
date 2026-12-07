
import {
  getStudentEnrollments,
  getCourseById,
  createEnrollment,
  deleteEnrollment
} from "./enrollmentRepository.js";

// Get student's enrollments
export const getMyEnrollments = async (studentId: number) => {
  return await getStudentEnrollments(studentId);
};

// Enroll in a course
export const enrollStudent = async (
  studentId: number,
  courseId: number
) => {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error("Invalid course ID");
  }

  const course = await getCourseById(courseId);

  if (!course) {
    throw new Error("Course not found");
  }

  return await createEnrollment(studentId, courseId);
};

// Withdraw from a course
export const withdrawStudent = async (
  studentId: number,
  courseId: number
) => {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error("Invalid course ID");
  }

  return await deleteEnrollment(studentId, courseId);
};
