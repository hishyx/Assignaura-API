import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { School, SchoolDTO } from "../../domain/entities/School.js";

export interface SchoolUserDTO {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: UserRoles;
  profilePicUrl: string | null;
  isActive: boolean;
}

export interface SchoolWithUsersDTO {
  school: School;
  users: SchoolUserDTO[];
}

export interface AddSchoolAdminDTO {
  name: string;
  email: string;
  password: string;
}

export interface EditSchoolInputDTO {
  name?: string;
  schoolCode?: string;
  defaultPassword?: string;
  logo?: Buffer;
  banner?: Buffer;
  removeLogo?: boolean;
  removeBanner?: boolean;
  isActive?: boolean;
  adminsToRemove?: string[];
  adminsToAdd?: AddSchoolAdminDTO[];
}

export interface EditSchoolDataDTO {
  name?: string;
  schoolCode?: string;
  defaultPassword?: string;
  logoUrl?: string | null;
  logoPublicId?: string | null;
  bannerUrl?: string | null;
  bannerPublicId?: string | null;
  isActive?: boolean;
  adminsToRemove?: string[];
  adminsToAdd?: AddSchoolAdminDTO[];
}

export interface EditSchoolResultDTO {
  school: SchoolDTO;
  admins: SchoolUserDTO[];
}

export interface SchoolRequestDTO {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}
