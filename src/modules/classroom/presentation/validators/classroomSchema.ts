import { z } from "zod";

export const getClassroomsQuerySchema = z.object({
  academicYearId: z.uuid().optional(),
  classTeacherId: z.uuid().optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((val) => val === "true")
    .optional(),
});

export const createClassroomSchema = z.object({
  class: z.string().trim().min(1),
  division: z.string().trim().min(1),
  classTeacherId: z.uuid().nullable().optional(),
});

export const editClassroomSchema = z
  .object({
    class: z.string().trim().min(1).optional(),
    division: z.string().trim().min(1).optional(),
    classTeacherId: z.uuid().nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field must be provided to update",
  });
