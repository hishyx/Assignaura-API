import {
  AssignmentDetailDTO,
  AssignmentListItemDTO,
  CreateAssignmentRepoDTO,
  EditAssignmentRepoDTO,
  GetAssignmentsDTO,
  StudentAnalyticsStatsDTO,
  StudentAssignmentDetailDTO,
  StudentAssignmentListItemDTO,
} from "../dtos/assignmentDto.js";

export interface IAssignmentRepository {
  getAssignments(filter: GetAssignmentsDTO): Promise<AssignmentListItemDTO[]>;
  getStudentAssignments(
    studentId: string,
  ): Promise<StudentAssignmentListItemDTO[]>;
  getStudentAssignmentById(
    assignmentId: string,
    studentId: string,
  ): Promise<StudentAssignmentDetailDTO | null>;
  isStudentEnrolledInClassroom(
    studentId: string,
    classroomId: string,
  ): Promise<boolean>;
  getStudentAnalyticsStats(
    studentId: string,
  ): Promise<StudentAnalyticsStatsDTO>;
  getAssignmentById(id: string): Promise<AssignmentDetailDTO | null>;
  isTeacherTeachingAssignment(
    teachingAssignmentId: string,
    teacherId: string,
  ): Promise<boolean>;
  createAssignment(data: CreateAssignmentRepoDTO): Promise<AssignmentDetailDTO>;
  editAssignment(
    id: string,
    data: EditAssignmentRepoDTO,
  ): Promise<AssignmentDetailDTO>;
}
