import AppError from "../../../../shared/application/AppError.js";
import { TimeTableSlotInputDTO } from "../dtos/timetableDto.js";

const toMinutes = (timeStr: string): number => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
};

export const validateTimeTableSlots = (
  slots: TimeTableSlotInputDTO[],
): void => {
  const sequences = new Set<number>();
  for (const slot of slots) {
    if (sequences.has(slot.sequence)) {
      throw new AppError("Duplicate slot sequence numbers are not allowed", 400);
    }
    sequences.add(slot.sequence);
  }

  const sortedByTime = [...slots].sort(
    (a, b) => toMinutes(a.startTime) - toMinutes(b.startTime),
  );
  for (let i = 1; i < sortedByTime.length; i++) {
    if (
      toMinutes(sortedByTime[i].startTime) <
      toMinutes(sortedByTime[i - 1].endTime)
    ) {
      throw new AppError("Time slots must not overlap", 400);
    }
  }
};
