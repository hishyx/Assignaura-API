import { z } from "zod";

export const getSubjectsQuerySchema = z.object({
  isActive: z
    .enum(["true", "false"])
    .transform((val) => val === "true")
    .optional(),
});

export const createSubjectSchema = z.object({
  name: z.string().trim().min(1),
});

export const editSubjectSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field must be provided to update",
  });
