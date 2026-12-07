
import {
  getStudentById,
  updateStudentName
} from "./studentRepository.js";

export const getStudentProfile = async (studentId: number) => {
  return await getStudentById(studentId);
};

export const updateStudentProfile = async (
  studentId: number,
  fullName: string
) => {
  if (!fullName || typeof fullName !== "string") {
    throw new Error("Full name is required");
  }

  const cleanName = fullName.trim();

  if (cleanName.length < 2) {
    throw new Error("Full name must contain at least 2 characters");
  }

  if (cleanName.length > 100) {
    throw new Error("Full name cannot exceed 100 characters");
  }

  return await updateStudentName(studentId, cleanName);
};
