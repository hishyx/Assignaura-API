import { z } from "zod";

export const getAssignmentsQuerySchema = z.object({
  teachingAssignmentId: z.uuid().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

export const createAssignmentSchema = z
  .object({
    teachingAssignmentId: z.uuid(),
    title: z.string().trim().min(1),
    description: z.string().trim().nullable().optional(),
    dueAt: z.coerce.date().nullable().optional(),
    allowLateSubmissions: z.boolean().optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  })
  .refine(
    (data) => data.status !== "PUBLISHED" || Boolean(data.dueAt),
    {
      message: "dueAt is required before publishing",
      path: ["dueAt"],
    },
  );

export const editAssignmentSchema = z
  .object({
    title: z.string().trim().min(1).optional(),
    description: z.string().trim().nullable().optional(),
    dueAt: z.coerce.date().nullable().optional(),
    allowLateSubmissions: z.boolean().optional(),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field must be provided to update",
  });
