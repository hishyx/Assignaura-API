import UserRoles from "../../domain/enums/UserRoles.js";

export interface TokenPayloadDTO {
  id: string;
  name: string;
  schoolId: string | null;
  role: UserRoles;
}

export interface RefreshTokenPayloadDTO {
  id: string;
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

