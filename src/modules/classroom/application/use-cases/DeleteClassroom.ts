import AppError from "../../../../shared/application/AppError.js";
import { ClassroomListItemDTO } from "../dtos/classroomDto.js";
import { IClassroomRepository } from "../interfaces/IClassroomRepository.js";

export default class DeleteClassroom {
  constructor(
    private readonly classroomRepo: Pick<
      IClassroomRepository,
      "getClassroomById" | "editClassroom"
    >,
  ) {}

  execute = async (
    classroomId: string,
    schoolId: string,
  ): Promise<ClassroomListItemDTO> => {
    const existing = await this.classroomRepo.getClassroomById(classroomId);

    if (!existing) {
      throw new AppError("Classroom not found", 404);
    }

    if (existing.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    return this.classroomRepo.editClassroom(classroomId, { isActive: false });
  };
}
