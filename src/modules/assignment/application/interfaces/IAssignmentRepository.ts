import {
  AssignmentAttachmentAccessDTO,
  AssignmentDetailDTO,
  AssignmentListItemDTO,
  AssignmentSubmissionContextDTO,
  CreateAssignmentRepoDTO,
  EditAssignmentRepoDTO,
  EvaluateSubmissionRepoDTO,
  EvaluationAttachmentAccessDTO,
  GetAssignmentsDTO,
  StudentAnalyticsStatsDTO,
  StudentAssignmentDetailDTO,
  StudentAssignmentListItemDTO,
  SubmissionAttachmentAccessDTO,
  SubmissionEvaluationTargetDTO,
  SubmissionItemDTO,
  SubmitAssignmentRepoDTO,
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
  getTeacherTeachingAssignmentScope(
    teachingAssignmentId: string,
    teacherId: string,
  ): Promise<{ schoolId: string } | null>;
  getAttachmentAccessInfo(
    assignmentId: string,
    attachmentId: string,
  ): Promise<AssignmentAttachmentAccessDTO | null>;
  createAssignment(data: CreateAssignmentRepoDTO): Promise<AssignmentDetailDTO>;
  editAssignment(
    id: string,
    data: EditAssignmentRepoDTO,
  ): Promise<AssignmentDetailDTO>;
  getAssignmentSubmissionContext(
    assignmentId: string,
    studentId: string,
  ): Promise<AssignmentSubmissionContextDTO | null>;
  upsertSubmission(data: SubmitAssignmentRepoDTO): Promise<SubmissionItemDTO>;
  getAssignmentSubmissions(assignmentId: string): Promise<SubmissionItemDTO[]>;
  getSubmissionAttachmentAccessInfo(
    assignmentId: string,
    submissionId: string,
    attachmentId: string,
  ): Promise<SubmissionAttachmentAccessDTO | null>;
  getEvaluationAttachmentAccessInfo(
    submissionId: string,
    attachmentId: string,
  ): Promise<EvaluationAttachmentAccessDTO | null>;
  getSubmissionEvaluationTarget(
    submissionId: string,
  ): Promise<SubmissionEvaluationTargetDTO | null>;
  evaluateSubmission(
    data: EvaluateSubmissionRepoDTO,
  ): Promise<SubmissionItemDTO>;
}
