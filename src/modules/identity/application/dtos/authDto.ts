import UserRoles from "../../domain/enums/UserRoles.js";

export interface LoginDTO {
  admissionNumber?: string;
  email?: string;
  schoolCode?: string;
  password: string;
  role: UserRoles;
}

export interface AuthResultDTO {
  user: {
    id: string;
    name: string;
    role: string;
  };
  token: string;
}

export interface JWTPayloadDTO {
  id: string;
  name: string;
  role: string;
}
