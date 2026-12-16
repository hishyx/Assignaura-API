import { z } from "zod";

const TIME_FORMAT_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

const dayOfWeekSchema = z.enum([
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
]);

const offDaysSchema = z
  .array(dayOfWeekSchema)
  .transform((days) => Array.from(new Set(days)))
  .refine((days) => days.length <= 6, {
    message: "At least one working day is required",
  });

const slotBaseFields = {
  name: z.string().trim().min(1),
  startTime: z
    .string()
    .trim()
    .regex(TIME_FORMAT_REGEX, "startTime must be in HH:MM or HH:MM:SS format"),
  endTime: z
    .string()
    .trim()
    .regex(TIME_FORMAT_REGEX, "endTime must be in HH:MM or HH:MM:SS format"),
  sequence: z.number().int().min(1).optional(),
  type: z.enum(["PERIOD", "BREAK", "LUNCH"]),
};

const hasValidTimeRange = (slot: { startTime: string; endTime: string }) =>
  slot.endTime > slot.startTime;

const timeRangeError = {
  message: "endTime must be after startTime",
  path: ["endTime"],
};

const slotSchema = z
  .object(slotBaseFields)
  .refine(hasValidTimeRange, timeRangeError);

const editSlotSchema = z
  .object({
    id: z.uuid().optional(),
    ...slotBaseFields,
  })
  .refine(hasValidTimeRange, timeRangeError);

export const createTimeTableTemplateSchema = z.object({
  name: z.string().trim().min(1),
  offDays: offDaysSchema.optional(),
  slots: z.array(slotSchema).min(1),
});

export const editTimeTableTemplateSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    offDays: offDaysSchema.optional(),
    slots: z.array(editSlotSchema).min(1).optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.offDays !== undefined ||
      data.slots !== undefined,
    {
      message: "At least one field must be provided to update",
    },
  );

export const getClassroomEntriesQuerySchema = z.object({
  dayOfTheWeek: dayOfWeekSchema.optional(),
});

export const createTimeTableEntrySchema = z.object({
  dayOfTheWeek: dayOfWeekSchema,
  timeSlotId: z.uuid(),
  teachingAssignmentId: z.uuid().nullable().optional(),
});
