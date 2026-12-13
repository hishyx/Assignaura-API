import {
  ClassroomDetailDTO,
  ClassroomListItemDTO,
  CreateClassroomRepoDTO,
  EditClassroomDTO,
  GetClassroomsDTO,
  SchoolClassroomStatsDTO,
} from "../dtos/classroomDto.js";

export interface IClassroomRepository {
  getClassrooms(filter: GetClassroomsDTO): Promise<ClassroomListItemDTO[]>;
  getClassroomById(id: string): Promise<ClassroomDetailDTO | null>;
  getSchoolClassroomStats(schoolId: string): Promise<SchoolClassroomStatsDTO>;
  findCurrentAcademicYear(schoolId: string): Promise<{ id: string } | null>;
  isActiveTeacherInSchool(
    teacherId: string,
    schoolId: string,
  ): Promise<boolean>;
  classroomExists(
    schoolId: string,
    academicYearId: string,
    className: string,
    division: string,
    excludeClassroomId?: string,
  ): Promise<boolean>;
  createClassroom(data: CreateClassroomRepoDTO): Promise<ClassroomListItemDTO>;
  editClassroom(
    id: string,
    data: EditClassroomDTO,
  ): Promise<ClassroomListItemDTO>;
}
