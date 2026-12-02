import { School } from "../../domain/entities/School.js";

export interface addSchoolDTO {
  name: string;
  schoolCode: string;
  logo?: string;
  banner?: string;
  admin: {
    name: string;
    email: string;
    password: string;
  };
}

export interface newSchoolDTO {
  name: string;
  schoolCode: string;
  logo?: Buffer;
  banner?: Buffer;
  admin: {
    name: string;
    email: string;
    password: string;
  };
}

export interface newSchoolResultDTO {
  school: School | null;
  admin: {
    name: string;
    email: string;
  } | null;
}
