import UserRoles from "../../../../shared/domain/enums/UserRoles.js";

export interface SchoolSummaryDTO {
  name: string;
  schoolCode: string;
  logo: string | null;
}

export interface BaseUserResultDTO {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  admissionNumber: string | null;
  role: UserRoles;
  schoolId: string | null;
  profilePicUrl: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  school: SchoolSummaryDTO | null;
}

export type BaseUserRecord = BaseUserResultDTO;

export interface GetUsersDTO {
  role: UserRoles | "ALL";
  schoolId?: string | null;
  classroomId?: string;
}

export interface UserFilterDTO {
  schoolId?: string;
  role?: UserRoles;
  classroomId?: string;
}

export interface UserClassroomSummaryDTO {
  id: string;
  class: string;
  division: string;
  academicYearId: string;
}

export interface UserListItemDTO {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  admissionNumber: string | null;
  role: UserRoles;
  schoolId: string | null;
  profilePicUrl: string | null;
  isActive: boolean;
  classroom?: UserClassroomSummaryDTO | null;
}

export interface RoleCountBreakdownDTO {
  total: number;
  active: number;
  inactive: number;
}

export interface UserRoleCountsDTO {
  total: number;
  active: number;
  inactive: number;
  byRole: Record<UserRoles, RoleCountBreakdownDTO>;
}

export interface CreateUserDTO {
  name: string;
  email?: string | null;
  phone?: string | null;
  admissionNumber?: string | null;
  password?: string;
  role: UserRoles;
  schoolId?: string | null;
  classroomId?: string | null;
  profilePic?: Buffer;
}

export interface CreateUserRepoDTO {
  name: string;
  email?: string | null;
  phone?: string | null;
  admissionNumber?: string | null;
  passwordHash: string;
  role: UserRoles;
  schoolId?: string | null;
  classroomId?: string | null;
  profilePicUrl?: string | null;
  profilePicPublicId?: string | null;
}

export interface EditUserDTO {
  name?: string;
  email?: string | null;
  phone?: string | null;
  admissionNumber?: string | null;
  password?: string;
  isActive?: boolean;
  classroomId?: string | null;
  profilePic?: Buffer;
  removeProfilePic?: boolean;
}

export interface EditUserRepoDTO {
  name?: string;
  email?: string | null;
  phone?: string | null;
  admissionNumber?: string | null;
  passwordHash?: string;
  isActive?: boolean;
  classroomId?: string | null;
  profilePicUrl?: string | null;
  profilePicPublicId?: string | null;
}

export interface AccountCenterMemberDTO {
  id: string;
  userId: string;
  name: string;
  email: string | null;
  admissionNumber: string | null;
  role: UserRoles;
  schoolId: string | null;
  profilePicUrl: string | null;
  isShared: boolean;
  school: {
    id: string;
    name: string;
    schoolCode: string;
    logoUrl: string | null;
  } | null;
}

export interface AccountCenterDTO {
  id: string | null;
  ownerId: string;
  isPrivate: boolean;
  accounts: AccountCenterMemberDTO[];
}
