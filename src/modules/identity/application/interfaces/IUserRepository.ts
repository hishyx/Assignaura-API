import { AuthContextDTO } from "../../../../shared/application/dtos/tokenDto.js";
import { LoginUserResultRecordDTO } from "../dtos/authDto.js";
import {
  BaseUserRecord,
  CreateUserRepoDTO,
  EditUserRepoDTO,
  UserFilterDTO,
  UserListItemDTO,
  UserRoleCountsDTO,
} from "../dtos/userDto.js";

export interface IUserRepository {
  emailExists(email: string): Promise<boolean>;
  admissionNumberExists(
    schoolId: string,
    admissionNumber: string,
  ): Promise<boolean>;
  createUser(data: CreateUserRepoDTO): Promise<UserListItemDTO>;
  editUser(id: string, data: EditUserRepoDTO): Promise<UserListItemDTO | null>;
  getUserById(id: string): Promise<UserListItemDTO | null>;
  getUserProfilePicPublicId(id: string): Promise<string | null>;
  getUsers(filter: UserFilterDTO): Promise<UserListItemDTO[]>;
  getClassroomAuthInfo(
    classroomId: string,
  ): Promise<{ schoolId: string; classTeacherId: string | null } | null>;
  isStudentOfClassTeacher(
    studentId: string,
    teacherId: string,
    schoolId: string,
  ): Promise<boolean>;
  getUserCountsByRole(schoolId?: string): Promise<UserRoleCountsDTO>;
  getBaseUserById(id: string): Promise<BaseUserRecord | null>;
  getUserByEmail(email: string): Promise<LoginUserResultRecordDTO | null>;
  getStudentByAdmissionNumberAndSchoolCode(
    admissionNumber: string,
    schoolCode: string,
  ): Promise<LoginUserResultRecordDTO | null>;
  getAuthContextById(id: string): Promise<AuthContextDTO | null>;
}
