import { School } from "../../domain/entities/School.js";
import { School as PrismaSchool } from "../../../../../generated/prisma/client.js";

export const schoolToDomain = (school: PrismaSchool | null): School | null => {
  if (!school) return null;

  const { id, name, schoolCode, logo, banner, isActive } = school;

  return new School(id, name, schoolCode, logo, banner, isActive);
};

export default schoolToDomain;
