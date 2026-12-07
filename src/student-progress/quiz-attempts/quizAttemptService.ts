
import {
  getStudentQuizAttempts,
  checkStudentEnrollment,
  getQuizById,
  getNextAttemptNumber,
  createQuizAttempt
} from "./quizAttemptRepository.js";

// Get student's quiz attempts
export const getMyQuizAttempts = async (studentId: number) => {
  return await getStudentQuizAttempts(studentId);
};

// Submit a quiz attempt
export const submitQuizAttempt = async (
  studentId: number,
  courseId: number,
  quizNo: number,
  score: number
) => {
  // Validate the course ID
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error("Invalid course ID");
  }

  // Validate the quiz number
  if (!Number.isInteger(quizNo) || quizNo <= 0) {
    throw new Error("Invalid quiz number");
  }

  // Validate the score
  if (!Number.isInteger(score) || score < 0 || score > 100) {
    throw new Error("Score must be between 0 and 100");
  }

  // Check enrollment
  const enrollment = await checkStudentEnrollment(
    studentId,
    courseId
  );

  if (!enrollment) {
    throw new Error("You must enroll in this course first");
  }

  // Check quiz existence
  const quiz = await getQuizById(courseId, quizNo);

  if (!quiz) {
    throw new Error("Quiz not found");
  }

  // Calculate next attempt number
  const attemptNo = await getNextAttemptNumber(
    studentId,
    courseId,
    quizNo
  );

  // Save the attempt
  return await createQuizAttempt(
    studentId,
    courseId,
    quizNo,
    attemptNo,
    score
  );
};
