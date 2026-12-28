import {
  CreateTeachingAssignmentDTO,
  EditTeachingAssignmentDTO,
  GetTeachingAssignmentsDTO,
  TeacherAnalyticsStatsDTO,
  TeachingAssignmentItemDTO,
} from "../dtos/teachingAssignmentDto.js";

export interface ITeachingAssignmentRepository {
  getTeachingAssignments(
    filter: GetTeachingAssignmentsDTO,
  ): Promise<TeachingAssignmentItemDTO[]>;
  getTeachingAssignmentById(
    id: string,
  ): Promise<TeachingAssignmentItemDTO | null>;
  isActiveTeacherInSchool(teacherId: string, schoolId: string): Promise<boolean>;
  isActiveSubjectInSchool(subjectId: string, schoolId: string): Promise<boolean>;
  isActiveClassroomInSchool(
    classroomId: string,
    schoolId: string,
  ): Promise<boolean>;
  getClassroomAuthInfo(
    classroomId: string,
  ): Promise<{ schoolId: string; classTeacherId: string | null } | null>;
  getStudentActiveClassroomIds(
    studentId: string,
    schoolId: string,
  ): Promise<string[]>;
  assignmentExists(
    schoolId: string,
    teacherId: string,
    subjectId: string,
    classroomId: string,
    excludeId?: string,
  ): Promise<boolean>;
  createTeachingAssignment(
    data: CreateTeachingAssignmentDTO,
  ): Promise<TeachingAssignmentItemDTO>;
  editTeachingAssignment(
    id: string,
    data: EditTeachingAssignmentDTO,
  ): Promise<TeachingAssignmentItemDTO>;
  deleteTeachingAssignment(id: string): Promise<TeachingAssignmentItemDTO>;
  getTeacherAnalyticsStats(
    teacherId: string,
    schoolId: string,
  ): Promise<TeacherAnalyticsStatsDTO>;
}
