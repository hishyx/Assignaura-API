import {
  ClassroomListItemDTO,
  GetClassroomsDTO,
} from "../dtos/classroomDto.js";
import { IClassroomRepository } from "../interfaces/IClassroomRepository.js";

export default class GetClassrooms {
  constructor(private readonly classroomRepo: IClassroomRepository) {}

  execute = async (
    requestData: GetClassroomsDTO,
  ): Promise<ClassroomListItemDTO[]> => {
    return this.classroomRepo.getClassrooms(requestData);
  };
}
