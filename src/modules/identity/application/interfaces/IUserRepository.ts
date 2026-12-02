import { User } from "../../domain/entities/User.js";
import UserRoles from "../../domain/enums/UserRoles.js";
import { AuthContextDTO, LoginUserResultRecordDTO } from "../dtos/authDto.js";
import { BaseUserRecord } from "../dtos/userDto.js";

export interface IUserRepository {
  getBaseUserById(id: string): Promise<BaseUserRecord | null>;
  getUserByEmail(email: string): Promise<LoginUserResultRecordDTO | null>;
  getStudentByAdmissionNumberAndSchoolCode(
    admissionNumber: string,
    schoolCode: string,
  ): Promise<LoginUserResultRecordDTO | null>;
  getAuthContextById(id: string): Promise<AuthContextDTO | null>;
}
