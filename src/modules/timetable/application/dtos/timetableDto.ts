export type TimeTableSlotType = "PERIOD" | "BREAK" | "LUNCH";

export type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

export interface TimeTableSlotInputDTO {
  name: string;
  startTime: string;
  endTime: string;
  sequence: number;
  type: TimeTableSlotType;
}

export interface CreateTimeTableTemplateDTO {
  schoolId: string;
  name: string;
  offDays?: DayOfWeek[];
  slots: TimeTableSlotInputDTO[];
}

export interface TimeTableSlotDTO {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  sequence: number;
  type: TimeTableSlotType;
}

export interface TimeTableTemplateDTO {
  id: string;
  name: string;
  schoolId: string;
  offDays: DayOfWeek[];
  createdAt: Date;
  updatedAt: Date;
  slots: TimeTableSlotDTO[];
}

export interface EditTimeTableSlotInputDTO extends TimeTableSlotInputDTO {
  id?: string;
}

export interface EditTimeTableTemplateDTO {
  name?: string;
  offDays?: DayOfWeek[];
  slots?: EditTimeTableSlotInputDTO[];
}

export interface CreateTimeTableEntryDTO {
  classroomId: string;
  dayOfTheWeek: DayOfWeek;
  timeSlotId: string;
  teachingAssignmentId?: string | null;
}

export interface TimeTableEntryDTO {
  id: string;
  timetableId: string;
  classroomId: string;
  classroom: {
    id: string;
    class: string;
    division: string;
  };
  dayOfTheWeek: DayOfWeek;
  timeSlotId: string;
  teachingAssignmentId: string | null;
  timeSlot: TimeTableSlotDTO;
  teachingAssignment: {
    id: string;
    teacher: {
      id: string;
      name: string;
    };
    subject: {
      id: string;
      name: string;
    };
  } | null;
}
