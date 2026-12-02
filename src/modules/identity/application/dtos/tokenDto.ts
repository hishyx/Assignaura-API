import UserRoles from "../../domain/enums/UserRoles.js";

export interface TokenPayloadDTO {
  id: string;
  name: string;
  schoolId: string | null;
  role: UserRoles;
}
