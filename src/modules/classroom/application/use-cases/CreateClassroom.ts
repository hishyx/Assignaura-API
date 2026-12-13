import AppError from "../../../../shared/application/AppError.js";
import {
  ClassroomListItemDTO,
  CreateClassroomDTO,
} from "../dtos/classroomDto.js";
import { IClassroomRepository } from "../interfaces/IClassroomRepository.js";

export default class CreateClassroom {
  constructor(
    private readonly classroomRepo: Pick<
      IClassroomRepository,
      | "findCurrentAcademicYear"
      | "isActiveTeacherInSchool"
      | "classroomExists"
      | "createClassroom"
    >,
  ) {}

  execute = async (
    data: CreateClassroomDTO,
  ): Promise<ClassroomListItemDTO> => {
    const currentAcademicYear =
      await this.classroomRepo.findCurrentAcademicYear(data.schoolId);

    if (!currentAcademicYear) {
      throw new AppError(
        "No current academic year found for this school",
        400,
      );
    }

    const resolvedAcademicYearId = currentAcademicYear.id;

    if (data.classTeacherId) {
      const isValidTeacher = await this.classroomRepo.isActiveTeacherInSchool(
        data.classTeacherId,
        data.schoolId,
      );

      if (!isValidTeacher) {
        throw new AppError(
          "Valid active teacher in this school not found",
          400,
        );
      }
    }

    const exists = await this.classroomRepo.classroomExists(
      data.schoolId,
      resolvedAcademicYearId,
      data.class,
      data.division,
    );

    if (exists) {
      throw new AppError(
        "Classroom already exists for this academic year",
        409,
      );
    }

    return this.classroomRepo.createClassroom({
      class: data.class,
      division: data.division,
      schoolId: data.schoolId,
      academicYearId: resolvedAcademicYearId,
      classTeacherId: data.classTeacherId ?? null,
    });
  };
}
