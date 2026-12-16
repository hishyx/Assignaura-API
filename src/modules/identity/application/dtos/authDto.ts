import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { User } from "../../domain/entities/User.js";

export interface LoginDTO {
  admissionNumber?: string;
  email?: string;
  schoolCode?: string;
  password: string;
  role?: UserRoles;
}

export interface LoginUserResultRecordDTO {
  user: User;
  schoolIsActive: boolean | null;
}

export interface AuthResultDTO {
  user: {
    id: string;
    name: string;
    role: string;
  };
  accessToken: string;
  refreshToken: string;
}
