import AppError from "../../../../shared/application/AppError.js";
import {
  EditTeachingAssignmentDTO,
  TeachingAssignmentItemDTO,
} from "../dtos/teachingAssignmentDto.js";
import { ITeachingAssignmentRepository } from "../interfaces/ITeachingAssignmentRepository.js";

export default class EditTeachingAssignment {
  constructor(
    private readonly teachingAssignmentRepo: Pick<
      ITeachingAssignmentRepository,
      | "getTeachingAssignmentById"
      | "isActiveTeacherInSchool"
      | "isActiveSubjectInSchool"
      | "isActiveClassroomInSchool"
      | "assignmentExists"
      | "editTeachingAssignment"
    >,
  ) {}

  execute = async (
    assignmentId: string,
    data: EditTeachingAssignmentDTO,
    schoolId: string,
  ): Promise<TeachingAssignmentItemDTO> => {
    const existing =
      await this.teachingAssignmentRepo.getTeachingAssignmentById(assignmentId);

    if (!existing) {
      throw new AppError("Teaching assignment not found", 404);
    }

    if (existing.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (data.teacherId !== undefined) {
      const validTeacher =
        await this.teachingAssignmentRepo.isActiveTeacherInSchool(
          data.teacherId,
          existing.schoolId,
        );
      if (!validTeacher) {
        throw new AppError(
          "Valid active teacher in this school not found",
          400,
        );
      }
    }

    if (data.subjectId !== undefined) {
      const validSubject =
        await this.teachingAssignmentRepo.isActiveSubjectInSchool(
          data.subjectId,
          existing.schoolId,
        );
      if (!validSubject) {
        throw new AppError(
          "Valid active subject in this school not found",
          400,
        );
      }
    }

    if (data.classroomId !== undefined) {
      const validClassroom =
        await this.teachingAssignmentRepo.isActiveClassroomInSchool(
          data.classroomId,
          existing.schoolId,
        );
      if (!validClassroom) {
        throw new AppError(
          "Valid active classroom in this school not found",
          400,
        );
      }
    }

    const nextTeacherId = data.teacherId ?? existing.teacherId;
    const nextSubjectId = data.subjectId ?? existing.subjectId;
    const nextClassroomId = data.classroomId ?? existing.classroomId;

    const duplicate = await this.teachingAssignmentRepo.assignmentExists(
      existing.schoolId,
      nextTeacherId,
      nextSubjectId,
      nextClassroomId,
      existing.id,
    );

    if (duplicate) {
      throw new AppError("Teaching assignment already exists", 409);
    }

    return this.teachingAssignmentRepo.editTeachingAssignment(assignmentId, data);
  };
}
