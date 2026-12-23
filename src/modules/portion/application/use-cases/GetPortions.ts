import AppError from "../../../../shared/application/AppError.js";
import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  getMonthUtcRange,
  toUtcDateOnly,
} from "../../../attendance/application/utils/attendanceDate.js";
import {
  GetPortionsFilterDTO,
  GetPortionsQueryDTO,
  PortionDTO,
  PortionRequester,
} from "../dtos/portionDto.js";
import { IPortionRepository } from "../interfaces/IPortionRepository.js";
import { withSignedPortionAttachmentUrls } from "../utils/portionAttachments.js";

export default class GetPortions {
  constructor(
    private readonly portionRepo: Pick<
      IPortionRepository,
      "getPortions" | "getClassroomAuthInfo" | "getStudentActiveClassroomIds"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (
    query: GetPortionsQueryDTO,
    requester: PortionRequester,
  ): Promise<PortionDTO[]> => {
    const filter: GetPortionsFilterDTO = {
      schoolId: requester.schoolId,
      teachingAssignmentId: query.teachingAssignmentId,
      classroomId: query.classroomId,
      subjectId: query.subjectId,
      timetableEntryId: query.timetableEntryId,
    };

    if (query.date) {
      const day = toUtcDateOnly(query.date);
      filter.startDate = day;
      filter.endDate = day;
    } else if (query.month) {
      const { startDate, endDate } = getMonthUtcRange(query.month);
      filter.startDate = startDate;
      filter.endDate = endDate;
    }

    if (requester.role === UserRoles.TEACHER) {
      let isClassTeacher = false;
      if (query.classroomId) {
        const classroom = await this.portionRepo.getClassroomAuthInfo(
          query.classroomId,
        );
        isClassTeacher =
          classroom !== null &&
          classroom.schoolId === requester.schoolId &&
          classroom.classTeacherId === requester.userId;
      }

      if (!isClassTeacher) {
        filter.teacherId = requester.userId;
      }
    } else if (requester.role === UserRoles.STUDENT) {
      const activeClassroomIds =
        await this.portionRepo.getStudentActiveClassroomIds(
          requester.userId,
          requester.schoolId,
        );

      if (query.classroomId) {
        if (!activeClassroomIds.includes(query.classroomId)) {
          throw new AppError("Forbidden", 403);
        }
      } else {
        if (activeClassroomIds.length === 0) {
          return [];
        }
        filter.classroomIds = activeClassroomIds;
      }
    }

    const portions = await this.portionRepo.getPortions(filter);
    return Promise.all(
      portions.map((portion) =>
        withSignedPortionAttachmentUrls(this.storageProvider, portion),
      ),
    );
  };
}
