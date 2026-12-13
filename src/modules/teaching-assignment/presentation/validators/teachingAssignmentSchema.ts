import { z } from "zod";

export const getTeachingAssignmentsQuerySchema = z.object({
  teacherId: z.uuid().optional(),
  subjectId: z.uuid().optional(),
  classroomId: z.uuid().optional(),
});

export const createTeachingAssignmentSchema = z.object({
  teacherId: z.uuid(),
  subjectId: z.uuid(),
  classroomId: z.uuid(),
});

export const editTeachingAssignmentSchema = z
  .object({
    teacherId: z.uuid().optional(),
    subjectId: z.uuid().optional(),
    classroomId: z.uuid().optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field must be provided to update",
  });
