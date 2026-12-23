import { z } from "zod";
import { UploadFile } from "../../../../shared/application/interfaces/IStorageProvider.js";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidCalendarDate = (value: string): boolean => {
  if (!DATE_REGEX.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const emptyStringToNull = (val: unknown) => {
  if (typeof val === "string" && val.trim() === "") {
    return null;
  }
  return val;
};

const dateStringSchema = z
  .string()
  .trim()
  .refine(isValidCalendarDate, "date must be a valid YYYY-MM-DD calendar date");

const uploadFileSchema = z.object({
  buffer: z.instanceof(Buffer),
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
}) satisfies z.ZodType<UploadFile>;

export const createPortionSchema = z.object({
  teachingAssignmentId: z.uuid(),
  timetableEntryId: z.preprocess(
    emptyStringToNull,
    z.uuid().nullable().optional(),
  ),
  date: z.preprocess(emptyStringToNull, dateStringSchema.optional()),
  title: z.preprocess(
    emptyStringToNull,
    z.string().trim().max(200).nullable().optional(),
  ),
  description: z.string().trim().min(1),
  attachments: z.array(uploadFileSchema).max(5).optional(),
});

export const editPortionSchema = z
  .object({
    timetableEntryId: z.preprocess(
      emptyStringToNull,
      z.uuid().nullable().optional(),
    ),
    date: dateStringSchema.optional(),
    title: z.preprocess(
      emptyStringToNull,
      z.string().trim().max(200).nullable().optional(),
    ),
    description: z.string().trim().min(1).optional(),
    attachments: z.array(uploadFileSchema).max(5).optional(),
    attachmentsToRemove: z.array(z.uuid()).optional(),
  })
  .refine(
    (data) =>
      data.timetableEntryId !== undefined ||
      data.date !== undefined ||
      data.title !== undefined ||
      data.description !== undefined ||
      (data.attachments !== undefined && data.attachments.length > 0) ||
      (data.attachmentsToRemove !== undefined &&
        data.attachmentsToRemove.length > 0),
    {
      message: "At least one field or attachment change must be provided",
    },
  );

export const getPortionsQuerySchema = z.object({
  teachingAssignmentId: z.uuid().optional(),
  classroomId: z.uuid().optional(),
  subjectId: z.uuid().optional(),
  timetableEntryId: z.uuid().optional(),
  date: dateStringSchema.optional(),
  month: z
    .string()
    .trim()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "month must be in YYYY-MM format")
    .optional(),
});
