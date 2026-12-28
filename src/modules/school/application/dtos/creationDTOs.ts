import { School, SchoolDTO } from "../../domain/entities/School.js";

export interface addSchoolDTO {
  name: string;
  schoolCode: string;
  defaultPassword: string;
  logoUrl?: string;
  logoPublicId?: string;
  bannerUrl?: string;
  bannerPublicId?: string;
  admin: {
    name: string;
    email: string;
    password: string;
  };
}

export interface newSchoolDTO {
  name: string;
  schoolCode: string;
  defaultPassword: string;
  logo?: Buffer;
  banner?: Buffer;
  admin: {
    name: string;
    email: string;
    password: string;
  };
}

export interface SchoolRepositoryResultDTO {
  school: School | null;
  admin: {
    name: string;
    email: string;
  } | null;
}

export interface newSchoolResultDTO {
  school: SchoolDTO | null;
  admin: {
    name: string;
    email: string;
  } | null;
}
