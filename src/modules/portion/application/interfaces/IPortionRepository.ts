import {
  CreatePortionRepoDTO,
  EditPortionRepoDTO,
  GetPortionsFilterDTO,
  PortionRecordDTO,
} from "../dtos/portionDto.js";

export interface IPortionRepository {
  getTeacherTeachingAssignmentScope(
    teachingAssignmentId: string,
    teacherId: string,
    schoolId: string,
  ): Promise<{ id: string; schoolId: string; classroomId: string } | null>;
  getTimetableEntryTeachingAssignmentId(
    timetableEntryId: string,
  ): Promise<string | null>;
  portionExistsForEntryAndDate(
    timetableEntryId: string,
    date: Date,
    excludePortionId?: string,
  ): Promise<boolean>;
  createPortion(data: CreatePortionRepoDTO): Promise<PortionRecordDTO>;
  getPortionById(id: string): Promise<PortionRecordDTO | null>;
  editPortion(id: string, data: EditPortionRepoDTO): Promise<PortionRecordDTO>;
  getPortions(filter: GetPortionsFilterDTO): Promise<PortionRecordDTO[]>;
  getClassroomAuthInfo(
    classroomId: string,
  ): Promise<{ schoolId: string; classTeacherId: string | null } | null>;
  getStudentActiveClassroomIds(
    studentId: string,
    schoolId: string,
  ): Promise<string[]>;
}
