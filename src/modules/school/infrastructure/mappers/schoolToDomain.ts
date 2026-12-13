import { School as PrismaSchool } from "../../../../../generated/prisma/client.js";
import { School } from "../../domain/entities/School.js";

export const schoolToDomain = (school: PrismaSchool | null): School | null => {
  if (!school) return null;

  const {
    id,
    name,
    schoolCode,
    logoUrl,
    logoPublicId,
    bannerUrl,
    bannerPublicId,
    isActive,
  } = school;

  return new School(
    id,
    name,
    schoolCode,
    logoUrl,
    logoPublicId,
    bannerUrl,
    bannerPublicId,
    isActive,
  );
};

export default schoolToDomain;
