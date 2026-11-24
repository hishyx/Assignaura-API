import { User } from "../../domain/entities/User.js";
import UserRoles from "../../domain/enums/UserRoles.js";

export interface IUserRepository {
  getUserByEmail(email: string, role: UserRoles): Promise<User | null>;
  getStudentByAdmissionNumberAndSchoolCode(
    admissionNumber: string,
    schoolCode: string,
  ): Promise<User | null>;
}
