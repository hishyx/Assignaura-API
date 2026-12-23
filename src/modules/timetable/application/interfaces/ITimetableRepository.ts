import {
  CreateTimeTableEntryDTO,
  CreateTimeTableTemplateDTO,
  DayOfWeek,
  EditTimeTableTemplateDTO,
  TimeTableEntryDTO,
  TimeTableSlotType,
  TimeTableTemplateDTO,
} from "../dtos/timetableDto.js";

export interface ClassroomTimetableScopeDTO {
  id: string;
  schoolId: string;
  classTeacherId: string | null;
  isActive: boolean;
}

export interface TimeSlotScopeDTO {
  id: string;
  startTime: Date;
  endTime: Date;
  type: TimeTableSlotType;
  template: {
    id: string;
    schoolId: string;
    offDays: DayOfWeek[];
  };
}

export interface TeachingAssignmentScopeDTO {
  id: string;
  schoolId: string;
  classroomId: string;
  teacherId: string;
}

export interface ITimetableRepository {
  templateExists(schoolId: string): Promise<boolean>;
  getSchoolOffDays(schoolId: string): Promise<DayOfWeek[]>;
  getTemplates(schoolId: string): Promise<TimeTableTemplateDTO[]>;
  getTemplateById(id: string): Promise<TimeTableTemplateDTO | null>;
  createTemplate(
    data: CreateTimeTableTemplateDTO,
  ): Promise<TimeTableTemplateDTO>;
  editTemplate(
    id: string,
    data: EditTimeTableTemplateDTO,
  ): Promise<TimeTableTemplateDTO>;
  deleteTemplate(id: string): Promise<TimeTableTemplateDTO>;
  getClassroomScope(
    classroomId: string,
  ): Promise<ClassroomTimetableScopeDTO | null>;
  isTeacherAssignedToClassroom(
    teacherId: string,
    classroomId: string,
  ): Promise<boolean>;
  isStudentEnrolledInClassroom(
    studentId: string,
    classroomId: string,
  ): Promise<boolean>;
  getClassroomEntries(
    classroomId: string,
    dayOfTheWeek?: DayOfWeek,
  ): Promise<TimeTableEntryDTO[]>;
  getTeacherEntries(
    teacherId: string,
    schoolId: string,
    dayOfTheWeek?: DayOfWeek,
  ): Promise<TimeTableEntryDTO[]>;
  getTimeSlotScope(timeSlotId: string): Promise<TimeSlotScopeDTO | null>;
  getTeachingAssignmentScope(
    teachingAssignmentId: string,
  ): Promise<TeachingAssignmentScopeDTO | null>;
  findTeacherScheduleConflict(
    teacherId: string,
    excludeClassroomId: string,
    dayOfTheWeek: DayOfWeek,
    startTime: Date,
    endTime: Date,
  ): Promise<{ class: string; division: string } | null>;
  upsertEntry(
    data: CreateTimeTableEntryDTO & { sourceTemplateId: string },
  ): Promise<TimeTableEntryDTO>;
  deleteEntry(
    classroomId: string,
    dayOfTheWeek: DayOfWeek,
    timeSlotId: string,
  ): Promise<void>;
}
