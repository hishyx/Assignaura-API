import { User } from "../../domain/entities/User.js";
import UserRoles from "../../domain/enums/UserRoles.js";

export interface LoginDTO {
  admissionNumber?: string;
  email?: string;
  schoolCode?: string;
  password: string;
  role: UserRoles;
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
  token: string;
}

export interface AuthContextDTO {
  id: string;
  name: string;
  role: UserRoles;
  isActive: boolean;
  school: {
    id: string;
    isActive: boolean;
  } | null;
}
