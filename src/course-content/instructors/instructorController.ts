import type { Request, Response } from "express";

import {
  createInstructorService,
  getAllInstructorsService,
  getInstructorByIdService,
  updateInstructorService,
  deleteInstructorService,
} from "./instructorService.js";

// CREATE instructor
export async function createInstructorController(req: Request, res: Response) {
  const { full_name, email } = req.body;

  const instructor = await createInstructorService(full_name, email);

  res.status(201).json(instructor);
}

// READ all instructors
export async function getAllInstructorsController(req: Request, res: Response) {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);

  const result = await getAllInstructorsService(page, limit);

  res.status(200).json(result);
}

// READ instructor by ID
export async function getInstructorByIdController(req: Request, res: Response) {
  const id = Number(req.params.id);

  const instructor = await getInstructorByIdService(id);

  res.status(200).json(instructor);
}

// UPDATE instructor
export async function updateInstructorController(req: Request, res: Response) {
  const id = Number(req.params.id);

  const { full_name, email } = req.body;

  const instructor = await updateInstructorService(id, full_name, email);

  res.status(200).json(instructor);
}

// DELETE instructor
export async function deleteInstructorController(req: Request, res: Response) {
  const id = Number(req.params.id);

  const result = await deleteInstructorService(id);

  res.status(200).json(result);
}
