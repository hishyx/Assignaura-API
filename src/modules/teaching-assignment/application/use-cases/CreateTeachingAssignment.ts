import AppError from "../../../../shared/application/AppError.js";
import {
  CreateTeachingAssignmentDTO,
  TeachingAssignmentItemDTO,
} from "../dtos/teachingAssignmentDto.js";
import { ITeachingAssignmentRepository } from "../interfaces/ITeachingAssignmentRepository.js";

export default class CreateTeachingAssignment {
  constructor(
    private readonly teachingAssignmentRepo: Pick<
      ITeachingAssignmentRepository,
      | "isActiveTeacherInSchool"
      | "isActiveSubjectInSchool"
      | "isActiveClassroomInSchool"
      | "assignmentExists"
      | "createTeachingAssignment"
    >,
  ) {}

  execute = async (
    data: CreateTeachingAssignmentDTO,
  ): Promise<TeachingAssignmentItemDTO> => {
    const [validTeacher, validSubject, validClassroom] = await Promise.all([
      this.teachingAssignmentRepo.isActiveTeacherInSchool(
        data.teacherId,
        data.schoolId,
      ),
      this.teachingAssignmentRepo.isActiveSubjectInSchool(
        data.subjectId,
        data.schoolId,
      ),
      this.teachingAssignmentRepo.isActiveClassroomInSchool(
        data.classroomId,
        data.schoolId,
      ),
    ]);

    if (!validTeacher) {
      throw new AppError("Valid active teacher in this school not found", 400);
    }

    if (!validSubject) {
      throw new AppError("Valid active subject in this school not found", 400);
    }

    if (!validClassroom) {
      throw new AppError(
        "Valid active classroom in this school not found",
        400,
      );
    }

    const exists = await this.teachingAssignmentRepo.assignmentExists(
      data.schoolId,
      data.teacherId,
      data.subjectId,
      data.classroomId,
    );

    if (exists) {
      throw new AppError("Teaching assignment already exists", 409);
    }

    return this.teachingAssignmentRepo.createTeachingAssignment(data);
  };
}
