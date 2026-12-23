import { z } from "zod";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidCalendarDate = (value: string): boolean => {
  if (!DATE_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const dateStringSchema = z
  .string()
  .trim()
  .refine(
    isValidCalendarDate,
    "date must be a valid YYYY-MM-DD calendar date",
  );

export const getClassroomAttendanceQuerySchema = z.object({
  date: dateStringSchema.optional(),
});

export const getStudentAttendanceQuerySchema = z.object({
  month: z
    .string()
    .trim()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "month must be in YYYY-MM format")
    .optional(),
  classroomId: z.uuid().optional(),
});

export const markAttendanceSchema = z.object({
  date: dateStringSchema,
  status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]),
  remarks: z.string().trim().max(500).nullable().optional(),
});
