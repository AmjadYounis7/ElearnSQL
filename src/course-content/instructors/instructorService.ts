import {
  createInstructor,
  getAllInstructors,
  getInstructorById,
  updateInstructor,
  deleteInstructor,
  countInstructors,
} from "./instructorRepository.js";

import { HttpError } from "../../errors/httpError.js";

// Validate instructor information
function validateInstructor(fullName: unknown, email: unknown) {
  if (typeof fullName !== "string" || fullName.trim() === "") {
    throw new HttpError(400, "Full name is required");
  }

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw new HttpError(400, "Invalid email");
  }

  return {
    fullName: fullName.trim(),
    email: email.trim(),
  };
}

// Handle database conflicts
function handleInstructorError(error: unknown): never {
  if (typeof error === "object" && error !== null && "code" in error) {
    if (error.code === "23505") {
      throw new HttpError(409, "Instructor email already exists");
    }

    if (error.code === "23503") {
      throw new HttpError(409, "Instructor is referenced by another record");
    }
  }

  throw error;
}

// CREATE
export async function createInstructorService(
  fullName: unknown,
  email: unknown,
) {
  const data = validateInstructor(fullName, email);

  try {
    return await createInstructor(data.fullName, data.email);
  } catch (error) {
    handleInstructorError(error);
  }
}

// READ ALL
export async function getAllInstructorsService(page: number, limit: number) {
  if (!Number.isInteger(page) || page < 1) {
    throw new HttpError(400, "Invalid page number");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new HttpError(400, "Invalid limit");
  }

  const offset = (page - 1) * limit;

  const instructors = await getAllInstructors(limit, offset);

  const total = await countInstructors();

  return {
    data: instructors,
    pagination: {
      total: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// READ BY ID
export async function getInstructorByIdService(id: number) {
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, "Invalid instructor ID");
  }

  const instructor = await getInstructorById(id);

  if (!instructor) {
    throw new HttpError(404, "Instructor not found");
  }

  return instructor;
}

// UPDATE
export async function updateInstructorService(
  id: number,
  fullName: unknown,
  email: unknown,
) {
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, "Invalid instructor ID");
  }

  const data = validateInstructor(fullName, email);

  try {
    const instructor = await updateInstructor(id, data.fullName, data.email);

    if (!instructor) {
      throw new HttpError(404, "Instructor not found");
    }

    return instructor;
  } catch (error) {
    handleInstructorError(error);
  }
}

// DELETE
export async function deleteInstructorService(id: number) {
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, "Invalid instructor ID");
  }

  try {
    const deleted = await deleteInstructor(id);

    if (!deleted) {
      throw new HttpError(404, "Instructor not found");
    }

    return {
      message: "Instructor deleted successfully",
    };
  } catch (error) {
    handleInstructorError(error);
  }
}
