import { z } from "zod";

export const getAssignmentsQuerySchema = z.object({
  teachingAssignmentId: z.uuid().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

const attachmentFileSchema = z.object({
  buffer: z.instanceof(Buffer),
  fileName: z.string(),
  mimeType: z.string(),
});

export const createAssignmentSchema = z
  .object({
    teachingAssignmentId: z.uuid(),
    title: z.string().trim().min(1),
    description: z.string().trim().nullable().optional(),
    dueAt: z.coerce.date().nullable().optional(),
    allowLateSubmissions: z.boolean().optional(),
    status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
    attachments: z.array(attachmentFileSchema).optional(),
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
    attachments: z.array(attachmentFileSchema).optional(),
    attachmentsToRemove: z.array(z.uuid()).optional(),
  })
  .refine(
    (data) =>
      Object.entries(data).some(([key, value]) =>
        key === "attachments"
          ? Array.isArray(value) && value.length > 0
          : value !== undefined,
      ),
    {
      message: "At least one field or attachment must be provided to update",
    },
  );

export const submitAssignmentSchema = z.object({
  description: z.string().trim().nullable().optional(),
  attachments: z.array(attachmentFileSchema),
  attachmentsToRemove: z.array(z.uuid()).optional(),
});

export const evaluateSubmissionSchema = z.object({
  marksObtained: z.coerce.number().min(0),
  feedback: z.string().trim().nullable().optional(),
  publish: z.boolean().optional(),
  attachments: z.array(attachmentFileSchema).optional(),
  attachmentsToRemove: z.array(z.uuid()).optional(),
});
