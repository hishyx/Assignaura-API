import AppError from "../../../../shared/application/AppError.js";
import { ClassroomListItemDTO, EditClassroomDTO } from "../dtos/classroomDto.js";
import { IClassroomRepository } from "../interfaces/IClassroomRepository.js";

export default class EditClassroom {
  constructor(
    private readonly classroomRepo: Pick<
      IClassroomRepository,
      | "getClassroomById"
      | "isActiveTeacherInSchool"
      | "classroomExists"
      | "editClassroom"
    >,
  ) {}

  execute = async (
    classroomId: string,
    data: EditClassroomDTO,
    schoolId: string,
  ): Promise<ClassroomListItemDTO> => {
    const existing = await this.classroomRepo.getClassroomById(classroomId);

    if (!existing) {
      throw new AppError("Classroom not found", 404);
    }

    if (existing.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (data.classTeacherId) {
      const isValidTeacher = await this.classroomRepo.isActiveTeacherInSchool(
        data.classTeacherId,
        existing.schoolId,
      );

      if (!isValidTeacher) {
        throw new AppError(
          "Valid active teacher in this school not found",
          400,
        );
      }
    }

    if (data.class !== undefined || data.division !== undefined) {
      const nextClass = data.class ?? existing.class;
      const nextDivision = data.division ?? existing.division;

      const duplicateExists = await this.classroomRepo.classroomExists(
        existing.schoolId,
        existing.academicYearId,
        nextClass,
        nextDivision,
        existing.id,
      );

      if (duplicateExists) {
        throw new AppError(
          "Classroom already exists for this academic year",
          409,
        );
      }
    }

    return this.classroomRepo.editClassroom(classroomId, data);
  };
}
